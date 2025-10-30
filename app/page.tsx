"use client";

import React, { useEffect, useState } from "react";
import DynamicTable from "./components/DynamicTable";
import { MGNREGADistrictRecord } from "../models/mgnrega";

interface Location {
  state: string;
  district: string;
}

type DistrictRecordsMap = Record<string, MGNREGADistrictRecord[]>;

export default function Home() {
  // Component state
  const [data, setData] = useState<MGNREGADistrictRecord | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [stage, setStage] = useState<"initial" | "loading" | "manual" | "data">("initial");
  const [showDropdowns, setShowDropdowns] = useState(false);
  const [states, setStates] = useState<string[]>([]);
  const [districts, setDistricts] = useState<string[]>([]);
  const [selectedState, setSelectedState] = useState<string>("");
  const [selectedDistrict, setSelectedDistrict] = useState<string>("");
  const [districtRecordsMap, setDistrictRecordsMap] = useState<DistrictRecordsMap>({});

  // --- Static list of states ---
  useEffect(() => {
    setStates([
      "UTTAR PRADESH", "MADHYA PRADESH", "BIHAR", "ASSAM", "MAHARASHTRA",
      "GUJARAT", "RAJASTHAN", "TAMIL NADU", "CHHATTISGARH", "KARNATAKA",
      "TELANGANA", "ODISHA", "ANDHRA PRADESH", "PUNJAB", "JHARKHAND",
      "HARYANA", "ARUNACHAL PRADESH", "JAMMU AND KASHMIR", "MANIPUR",
      "UTTARAKHAND", "KERALA", "HIMACHAL PRADESH", "MEGHALAYA", "WEST BENGAL",
      "MIZORAM", "NAGALAND", "TRIPURA", "SIKKIM", "ANDAMAN AND NICOBAR",
      "LADAKH", "PUDUCHERRY", "GOA", "DN HAVELI AND DD", "LAKSHADWEEP"
    ].sort());
  }, []);

  // --- Helper functions ---
  const getUserCoordinates = () =>
    new Promise<{ latitude: number; longitude: number }>((resolve, reject) => {
      if (!navigator.geolocation) return reject("Geolocation not supported");
      navigator.geolocation.getCurrentPosition(
        (pos) => resolve({
          latitude: pos.coords.latitude,
          longitude: pos.coords.longitude,
        }),
        reject
      );
    });

  const getUserLocation = async (): Promise<Location> => {
    const { latitude, longitude } = await getUserCoordinates();
    const res = await fetch(`/api/reverseGeocode?lat=${latitude}&lon=${longitude}`);
    const data = await res.json();
    if (data.error) throw new Error(data.error);
    return { state: data.state, district: data.district };
  };

  const getCurrentFinancialYear = () => {
    const today = new Date();
    const year = today.getFullYear();
    const month = today.getMonth() + 1;
    return month >= 4 ? `${year}-${year + 1}` : `${year - 1}-${year}`;
  };

  const fetchAllStateData = async (state: string, finYear = getCurrentFinancialYear()) => {
    try {
      // First try to get cached data
      const cached = localStorage.getItem(`mgnrega_state_${state}`);
      if (cached) {
        const parsedCache = JSON.parse(cached);
        if (parsedCache && Object.keys(parsedCache).length > 0) {
          return parsedCache;
        }
      }

      const apiUrl = process.env.NEXT_PUBLIC_API_URL;
      const apiKey = process.env.NEXT_PUBLIC_API_KEY;

      if (!apiUrl || !apiKey) {
        throw new Error("API configuration missing");
      }

      const res = await fetch(
        `${apiUrl}?api-key=${apiKey}&format=json&filters%5Bstate_name%5D=${encodeURIComponent(
          state.toUpperCase().trim()
        )}&filters[fin_year]=${encodeURIComponent(finYear)}&limit=1000`
      );

      if (!res.ok) {
        const errorText = await res.text();
        throw new Error(`Failed to fetch MGNREGA data: ${errorText}`);
      }

      const allRecords = await res.json();
      
      // Validate response data
      if (!allRecords || !allRecords.records || allRecords.records.length === 0) {
        throw new Error("No data available for selected state");
      }
      
      const map: DistrictRecordsMap = {};
      const monthOrder = [
        "Jan", "Feb", "Mar", "Apr", "May", "Jun",
        "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"
      ];

      allRecords.records?.forEach((r: any) => {
        const districtKey = r.district_name.toUpperCase();
        if (!map[districtKey]) map[districtKey] = [];
        const existingIndex = map[districtKey].findIndex(rec => rec.month === r.month);
        if (existingIndex === -1) {
          map[districtKey].push(r);
        } else if (+r.Total_Individuals_Worked > +map[districtKey][existingIndex].Total_Individuals_Worked) {
          map[districtKey][existingIndex] = r;
        }
      });

      Object.keys(map).forEach(district => {
        map[district].sort((a, b) => monthOrder.indexOf(b.month) - monthOrder.indexOf(a.month));
      });

      // Store in localStorage
      localStorage.setItem(`mgnrega_state_${state}`, JSON.stringify(map));
      return map;
    } catch (error) {
      console.error('Error fetching state data:', error);
      throw error;
    }
  };

  const getLatestDistrictRecord = (records: MGNREGADistrictRecord[]) => records[0];

  // --- Main load logic ---
  useEffect(() => {
    setStage("initial");
  }, []);

  // --- Detect user location ---
  const handleDetectDistrict = async () => {
    setStage("loading");
    try {
      const location = await getUserLocation();
      const state = location.state.toUpperCase();
      const district = location.district.toUpperCase();
      const map = await fetchAllStateData(state);
      setDistrictRecordsMap(map);
      setDistricts(Object.keys(map).sort());
      setSelectedState(state);

      const normalizedDistrict = district.replace(/[^A-Z]/g, "").trim();
      const allDistricts = Object.keys(map);
      let matchedDistrict = allDistricts.find(d => d === normalizedDistrict);
      if (!matchedDistrict) {
        matchedDistrict = allDistricts.find(d =>
          d.includes(normalizedDistrict) || normalizedDistrict.includes(d)
        );
      }

      if (matchedDistrict) {
        setSelectedDistrict(matchedDistrict);
        setData(getLatestDistrictRecord(map[matchedDistrict]));
        setStage("data");
        localStorage.setItem("mgnrega_selected_state", state);
        localStorage.setItem("mgnrega_selected_district", matchedDistrict);
      } else {
        setStage("manual");
      }
    } catch (err) {
      console.warn("Automatic detection failed, fallback to manual", err);
      setStage("manual");
    }
  };

  const handleStateChange = async (state: string) => {
    try {
      setError("");
      setLoading(true);
      setSelectedState(state);
      setSelectedDistrict("");
      setDistricts([]);

      if (!state) {
        setLoading(false);
        return;
      }

      const map = await fetchAllStateData(state);
      
      if (map && Object.keys(map).length > 0) {
        setDistrictRecordsMap(map);
        setDistricts(Object.keys(map).sort());
      } else {
        throw new Error('No data available for the selected state. Please try a different state.');
      }
    } catch (error: any) {
      console.error('Error loading state data:', error);
      setSelectedState("");
      setDistricts([]);
      setDistrictRecordsMap({});
      setError(error.message || 'Failed to load state data. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleFetchSelectedDistrict = () => {
    if (!selectedDistrict || !districtRecordsMap[selectedDistrict]) return;
    setData(getLatestDistrictRecord(districtRecordsMap[selectedDistrict]));
    setStage("data");
    localStorage.setItem("mgnrega_selected_state", selectedState);
    localStorage.setItem("mgnrega_selected_district", selectedDistrict);
    setShowDropdowns(false);
  };

  return (
    <main className="w-full">
      {stage === "initial" && (
        <div className="relative overflow-hidden rounded-2xl border border-emerald-500/20 bg-gradient-to-br from-slate-900 via-emerald-900 to-slate-900 text-white shadow-2xl">
          <div className="px-6 py-10 sm:px-10 sm:py-14 backdrop-blur-sm">
            <div className="max-w-2xl">
              <h1 className="text-3xl sm:text-4xl font-bold tracking-tight bg-clip-text text-transparent bg-gradient-to-r from-emerald-200 via-teal-200 to-emerald-200">
                Welcome to MGNREGA Insights
              </h1>
              <p className="mt-3 text-emerald-100/80">
                Explore district-level employment and expenditure trends powered by public MGNREGA data.
              </p>
              <div className="mt-6 flex flex-wrap gap-3">
                <button 
                  onClick={handleDetectDistrict} 
                  className="px-4 py-2 rounded-lg bg-emerald-500 hover:bg-emerald-400 text-white font-semibold transition-all hover:shadow-lg"
                >
                  Detect Your District
                </button>
                <button 
                  onClick={() => setStage("manual")} 
                  className="px-4 py-2 rounded-lg bg-white/10 hover:bg-white/20 border border-emerald-500/30 text-white font-semibold transition-all hover:shadow-lg"
                >
                  Select Manually
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {stage === "loading" && (
        <div className="flex flex-col items-center justify-center py-24 text-[color:var(--muted-foreground)]">
          <div className="w-12 h-12 border-4 border-[color:var(--brand)] border-t-transparent rounded-full animate-spin"></div>
          <p className="mt-4 text-lg font-medium">Loading data...</p>
        </div>
      )}

      {error && (
        <div className="container mx-auto px-4 sm:px-6 lg:px-8 max-w-4xl">
          <div className="mt-6 rounded-xl border border-red-500/20 bg-gradient-to-br from-slate-800/50 via-red-900/30 to-slate-900/50 backdrop-blur-sm p-6 sm:p-8 shadow-2xl">
            <div className="flex items-center gap-4">
              <div className="flex-shrink-0 w-12 h-12 rounded-full bg-red-500/10 flex items-center justify-center">
                <svg className="w-6 h-6 text-red-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
              </div>
              <div>
                <h3 className="text-xl font-semibold text-red-500">Error</h3>
                <p className="mt-1 text-red-200/80">{error}</p>
              </div>
            </div>
            <div className="mt-6">
              <button
                onClick={() => {
                  setError("");
                  setStage("manual");
                }}
                className="px-4 py-2 rounded-lg bg-red-500 hover:bg-red-400 text-white font-semibold transition-all hover:shadow-lg"
              >
                Try Again
              </button>
            </div>
          </div>
        </div>
      )}

      {stage === "manual" && !error && (
        <div className="container mx-auto px-4 sm:px-6 lg:px-8 max-w-4xl">
          {loading ? (
            <div className="mt-6 rounded-xl border border-emerald-500/20 bg-gradient-to-br from-slate-800/50 via-emerald-900/30 to-slate-900/50 backdrop-blur-sm p-6 sm:p-8 shadow-2xl flex items-center justify-center">
              <div className="text-center">
                <div className="w-12 h-12 border-4 border-emerald-500 border-t-transparent rounded-full animate-spin mx-auto"></div>
                <p className="mt-4 text-emerald-200/80">Loading state data...</p>
              </div>
            </div>
          ) : (
            <div className="mt-6 rounded-xl border border-emerald-500/20 bg-gradient-to-br from-slate-800/50 via-emerald-900/30 to-slate-900/50 backdrop-blur-sm p-6 sm:p-8 shadow-2xl">
              <div className="mb-6">
                <h2 className="text-2xl sm:text-3xl font-bold tracking-tight bg-clip-text text-transparent bg-gradient-to-r from-emerald-200 to-teal-200">
                  Choose your location
                </h2>
                <p className="mt-2 text-emerald-100/70 text-base sm:text-lg">
                  Select your state and district below
                </p>
                <p className="text-emerald-200/50 text-sm sm:text-base">
                  कृपया अपना राज्य और जिला चुनें
                </p>
              </div>
              
              <div className="space-y-4 sm:space-y-6">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="relative">
                    <label className="block text-emerald-200/80 text-sm font-medium mb-2">State</label>
                    <select
                      className="w-full rounded-lg bg-slate-800/50 border border-emerald-500/30 text-white px-4 py-3 appearance-none hover:border-emerald-500/50 focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500 transition-all"
                      value={selectedState}
                      onChange={(e) => handleStateChange(e.target.value)}
                    >
                      <option value="">Select State</option>
                      {states.map((s) => (
                        <option key={s} value={s} className="bg-slate-800">
                          {s}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div className="relative">
                    <label className="block text-emerald-200/80 text-sm font-medium mb-2">District</label>
                    <select
                      className="w-full rounded-lg bg-slate-800/50 border border-emerald-500/30 text-white px-4 py-3 appearance-none hover:border-emerald-500/50 focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500 transition-all disabled:opacity-50"
                      value={selectedDistrict}
                      onChange={(e) => setSelectedDistrict(e.target.value)}
                      disabled={!districts.length}
                    >
                      <option value="">Select District</option>
                      {districts.map((d) => (
                        <option key={d} value={d} className="bg-slate-800">
                          {d}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                <div className="flex flex-col sm:flex-row justify-end gap-3 pt-4">
                  <button
                    onClick={handleFetchSelectedDistrict}
                    disabled={!selectedState || !selectedDistrict}
                    className="w-full sm:w-auto px-6 py-3 rounded-lg bg-emerald-500 hover:bg-emerald-400 text-white font-semibold transition-all hover:shadow-lg disabled:opacity-50 disabled:hover:bg-emerald-500 disabled:cursor-not-allowed"
                  >
                    Load District Data
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>
      )}

      {stage === "data" && data && (
        <DynamicTable
          district={data}
          showDropdowns={showDropdowns}
          setShowDropdowns={setShowDropdowns}
          selectedState={selectedState}
          setSelectedState={handleStateChange}
          states={states}
          selectedDistrict={selectedDistrict}
          setSelectedDistrict={setSelectedDistrict}
          districts={districts}
          handleFetchSelectedDistrict={handleFetchSelectedDistrict}
          districtRecordsMap={districtRecordsMap}
        />
      )}
    </main>
  );
}