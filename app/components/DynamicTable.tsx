"use client";
import React, { useMemo, useState } from "react";
import { MGNREGADistrictRecord } from "../../models/mgnrega";


import {
  BarChart3,
  Users,
  Wallet,
  CalendarDays,
  FileText,
  Shuffle,
  History,
  Columns3,
  ChevronDown,
  ArrowRightCircle,
} from "lucide-react";
import StatWithTTS from "./StatWithTTS";
import Section from "./Section";
import SummaryCard from "./SummaryCard";
import ViewHistory from "./ViewHistory";
import CompareView from "./CompareView";

type DistrictRecordsMap = Record<string, MGNREGADistrictRecord[]>;

interface Props {
  district: MGNREGADistrictRecord;
  showDropdowns: boolean;
  setShowDropdowns: (show: boolean) => void;
  selectedState: string;
  setSelectedState: (state: string) => void;
  states: string[];
  selectedDistrict: string;
  setSelectedDistrict: (district: string) => void;
  districts: string[];
  handleFetchSelectedDistrict: () => void;
  districtRecordsMap: DistrictRecordsMap;
}

const DynamicTable: React.FC<Props> = ({
  district,
  showDropdowns,
  setShowDropdowns,
  selectedState,
  setSelectedState,
  states,
  selectedDistrict,
  setSelectedDistrict,
  districts,
  handleFetchSelectedDistrict,
  districtRecordsMap,
}) => {
  const [showHistory, setShowHistory] = useState(false);
  const [showCompare, setShowCompare] = useState(false);
  const [expandedSection, setExpandedSection] = useState<string | null>(null);

  const formatNumber = (num?: number | string | null, inLakhs = false): string => {
    if (num === null || num === undefined || num === "") return "0";
    const n = typeof num === "string" ? parseFloat(num) : (num as number);
    if (Number.isNaN(n)) return "0";
    const formatted = n.toLocaleString("en-IN", {
      minimumFractionDigits: inLakhs ? 1 : 0,
      maximumFractionDigits: inLakhs ? 1 : 0,
    });
    return inLakhs ? `${formatted} Lakh` : formatted;
  };

  // small helper to toggle accordion sections
  const toggleSection = (key: string) => {
    setExpandedSection((s) => (s === key ? null : key));
  };

  // Lightweight summarised metrics (keeps original fields)
  const kpIs = useMemo(() => {
    return [
      {
        id: "activeWorkers",
        title: "Active Workers",
        value: formatNumber(district.Total_No_of_Active_Workers),
        icon: <Users className="w-4 h-4" />,
      },
      {
        id: "households",
        title: "Households Worked",
        value: formatNumber(district.Total_Households_Worked),
        icon: <ArrowRightCircle className="w-4 h-4" />,
      },
      {
        id: "expenditure",
        title: "Total Expenditure",
        value: `₹${formatNumber(Number(district.Total_Exp) || 0, true)}`,
        icon: <Wallet className="w-4 h-4" />,
      },
      {
        id: "avgWage",
        title: "Avg. wage/day",
        value: formatNumber(district.Average_Wage_rate_per_day_per_person),
        icon: <CalendarDays className="w-4 h-4" />,
      },
      {
        id: "totalWorks",
        title: "Works Taken Up",
        value: formatNumber(district.Total_No_of_Works_Takenup),
        icon: <BarChart3 className="w-4 h-4" />,
      },
    ];
  }, [district]);

  return (
    <div className="min-h-screen w-full bg-gradient-to-br from-slate-900 via-emerald-900/80 to-teal-900 text-gray-100 py-8 px-4 sm:px-6 lg:px-8">
      {/* container */}
      <div className="mx-auto max-w-7xl">
        {/* HERO / HEADER */}
        <div className="relative rounded-2xl border border-white/10 bg-gradient-to-br from-slate-800/50 via-emerald-900/30 to-slate-900/50 backdrop-blur-md shadow-2xl overflow-hidden">
          <div className="p-6 sm:p-8 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
            {/* Left: title */}
            <div>
              <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight">
                <span className="bg-clip-text text-transparent bg-gradient-to-r from-emerald-200 via-teal-300 to-emerald-200 animate-gradient">
                  {district.district_name}
                </span>
              </h1>
              <p className="text-sm font-medium mt-1">
                <span className="text-emerald-300">{district.state_name}</span>
                <span className="text-white/40 mx-2">•</span>
                <span className="text-teal-300">{district.month}</span>
                <span className="text-white/40 mx-2">•</span>
                <span className="text-emerald-300/80">FY {district.fin_year}</span>
              </p>
            </div>

            {/* Right: actions */}
            <div className="flex items-center gap-3 flex-wrap">
              <div className="flex gap-2">
                <button
                  onClick={() => setShowHistory(true)}
                  className="inline-flex items-center gap-2 rounded-lg bg-emerald-500 hover:bg-emerald-400 text-white px-4 py-2 text-sm font-semibold transition-all hover:shadow-lg"
                >
                  <History className="w-4 h-4" /> View History
                </button>

                <button
                  onClick={() => setShowCompare(true)}
                  className="inline-flex items-center gap-2 rounded-lg bg-teal-500 hover:bg-teal-400 text-white px-4 py-2 text-sm font-semibold transition-all hover:shadow-lg"
                >
                  <Columns3 className="w-4 h-4" /> Compare
                </button>
              </div>

              {!showDropdowns ? (
                <button
                  onClick={() => setShowDropdowns(true)}
                  className="inline-flex items-center gap-2 rounded-lg border border-emerald-500/30 bg-emerald-500/10 px-4 py-2 text-sm font-medium hover:bg-emerald-500/20 transition-all"
                >
                  <Shuffle className="w-4 h-4" /> Switch District
                </button>
              ) : (
                <div className="w-full">
                  <div className="flex flex-col sm:flex-row items-start sm:items-center gap-3 bg-gradient-to-br from-slate-800/70 to-emerald-900/30 rounded-lg p-4 border border-emerald-500/20 backdrop-blur-sm">
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 w-full">
                      <div className="relative">
                        <select
                          className="w-full rounded-lg bg-slate-800/50 border border-emerald-500/30 px-4 py-2 text-sm focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500 transition-all appearance-none"
                          value={selectedState}
                          onChange={(e) => setSelectedState(e.target.value)}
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
                        <select
                          className="w-full rounded-lg bg-slate-800/50 border border-emerald-500/30 px-4 py-2 text-sm focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500 transition-all appearance-none disabled:opacity-50"
                          value={selectedDistrict}
                          onChange={(e) => setSelectedDistrict(e.target.value)}
                          disabled={!selectedState}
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
                    <div className="flex gap-2 w-full sm:w-auto">
                      <button
                        onClick={handleFetchSelectedDistrict}
                        className="flex-1 sm:flex-none rounded-lg bg-emerald-500 px-4 py-2 text-sm font-semibold text-white hover:bg-emerald-400 transition-all hover:shadow-lg disabled:opacity-50"
                        disabled={!selectedState || !selectedDistrict}
                      >
                        Load
                      </button>
                      <button
                        onClick={() => setShowDropdowns(false)}
                        className="flex-1 sm:flex-none rounded-lg bg-rose-500/80 px-4 py-2 text-sm font-semibold text-white hover:bg-rose-400 transition-all hover:shadow-lg backdrop-blur-sm"
                      >
                        Cancel
                      </button>
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* KPI strip */}
          <div className="border-t border-white/6 p-4 sm:p-6">
            <div className="flex flex-wrap gap-4">
              {kpIs.map((k) => (
                <div
                  key={k.id}
                  className="flex-1 min-w-[160px] w-full max-w-none bg-gradient-to-br from-slate-800/50 to-emerald-900/20 rounded-xl p-4 backdrop-blur-sm border border-emerald-500/20 shadow-lg hover:border-emerald-500/30 hover:shadow-xl transition-all"
                >
                  <div className="flex items-center justify-between gap-3">
                    <div className="break-words whitespace-normal">
                      <p className="text-xs text-white/70">{k.title}</p>
                      <p className="text-xl sm:text-2xl font-semibold mt-1">{k.value}</p>
                    </div>
                    <div className="text-white/80 p-2 bg-white/5 rounded-full">
                      {k.icon}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* MAIN GRID */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mt-8">
          {/* Left column = main stacked sections */}
          <div className="lg:col-span-2 space-y-6">
            {/* Financial */}
            <div className="w-full rounded-2xl border border-white/8 bg-white/4 p-4 sm:p-6 lg:p-8 shadow-lg overflow-visible max-w-none">
              {/* header: title only (removed top-right "details") */}
              <div className="mb-4">
                <h3 className="text-lg sm:text-xl font-semibold">{/* Section title */}</h3>
              </div>
              {/* body: allow wrapping and vertical overflow; use horizontal scroll only for extremely wide tables */}
              <div className="w-full overflow-visible">
                {/* make sure any table inside uses w-full and normal wrapping */}
                <div className="flex items-start justify-between">
                  <div className="flex items-center gap-3">
                    <div className="p-2 rounded-lg bg-emerald-500/20 ring-1 ring-emerald-500/30">
                      <Wallet className="w-5 h-5 text-emerald-400" />
                    </div>
                    <div>
                      <h3 className="text-lg font-semibold">Financial Details (in lakhs)</h3>
                      <p className="text-sm text-white/70">Expenditure breakdown and admin details</p>
                    </div>
                  </div>
                  <button
                    onClick={() => toggleSection("financial")}
                    className="flex items-center gap-1 text-sm text-white/70 hover:text-white transition"
                  >
                    Details <ChevronDown className="w-4 h-4" />
                  </button>
                </div>

                <div className={`mt-4 grid grid-cols-1 sm:grid-cols-2 gap-4 ${expandedSection === "financial" ? "opacity-100" : "opacity-95"}`}>
                  <div className="space-y-3">
                    <StatWithTTS label="% Category B" hindiLabel="श्रेणी बी कार्य" value={`${district.percent_of_Category_B_Works}%`} />
                    <StatWithTTS label="% Agri allied" hindiLabel="कृषि-संबंधित कार्य" value={`${district.percent_of_Expenditure_on_Agriculture_Allied_Works}%`} />
                    <StatWithTTS label="% NRM" hindiLabel="प्राकृतिक संसाधन प्रबंधन" value={`${district.percent_of_NRM_Expenditure}%`} />
                  </div>

                  <div className="space-y-3">
                    <StatWithTTS label="Total Expenditure" hindiLabel="कुल खर्च" value={`₹${formatNumber(district.Total_Exp, true)}`} />
                    <div className="pl-4 border-l border-white/6">
                      <StatWithTTS label="- Admin Expenditure" hindiLabel="- प्रशासनिक खर्च" value={`₹${formatNumber(district.Total_Adm_Expenditure, true)}`} />
                      <StatWithTTS label="- Material & Skilled Wages" hindiLabel="- सामग्री और कुशल मजदूरी" value={`₹${formatNumber(district.Material_and_skilled_Wages, true)}`} />
                      <StatWithTTS label="- Wages" hindiLabel="- मज़दूरी खर्च" value={`₹${formatNumber(district.Wages, true)}`} />
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Employment & Workers */}
            <div className="w-full rounded-2xl border border-white/8 bg-white/4 p-4 sm:p-6 lg:p-8 shadow-lg overflow-visible max-w-none">
              {/* header: title only (removed top-right "details") */}
              <div className="mb-4">
                <h3 className="text-lg sm:text-xl font-semibold">{/* Section title */}</h3>
              </div>
              {/* body: allow wrapping and vertical overflow; use horizontal scroll only for extremely wide tables */}
              <div className="w-full overflow-visible">
                {/* make sure any table inside uses w-full and normal wrapping */}
                <div className="flex items-start justify-between">
                  <div className="flex items-center gap-3">
                    <div className="p-2 rounded-lg bg-white/6">
                      <Users className="w-5 h-5 text-cyan-300" />
                    </div>
                    <div>
                      <h3 className="text-lg font-semibold">Employment & Workers</h3>
                      <p className="text-sm text-white/70">Labour budget, avg wage and household stats</p>
                    </div>
                  </div>
                  <button onClick={() => toggleSection("employment")} className="flex items-center gap-1 text-sm text-white/70 hover:text-white transition">
                    Details <ChevronDown className="w-4 h-4" />
                  </button>
                </div>

                <div className="mt-4 grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <StatWithTTS label="Approved Labour Budget" value={district.Approved_Labour_Budget} />
                  <StatWithTTS label="Avg. wage/day" value={district.Average_Wage_rate_per_day_per_person} />
                  <StatWithTTS label="Avg. days" value={district.Average_days_of_employment_provided_per_Household} />
                  <StatWithTTS label="Households worked" value={district.Total_Households_Worked} />
                </div>
              </div>
            </div>

            {/* Works Progress */}
            <div className="w-full rounded-2xl border border-white/8 bg-white/4 p-4 sm:p-6 lg:p-8 shadow-lg overflow-visible max-w-none">
              {/* header: title only (removed top-right "details") */}
              <div className="mb-4">
                <h3 className="text-lg sm:text-xl font-semibold">{/* Section title */}</h3>
              </div>
              {/* body: allow wrapping and vertical overflow; use horizontal scroll only for extremely wide tables */}
              <div className="w-full overflow-visible">
                {/* make sure any table inside uses w-full and normal wrapping */}
                <div className="flex items-start justify-between">
                  <div className="flex items-center gap-3">
                    <div className="p-2 rounded-lg bg-white/6">
                      <BarChart3 className="w-5 h-5 text-yellow-300" />
                    </div>
                    <div>
                      <h3 className="text-lg font-semibold">Works Progress</h3>
                      <p className="text-sm text-white/70">Completed, ongoing and nil-exp GPs</p>
                    </div>
                  </div>
                  <button onClick={() => toggleSection("works")} className="flex items-center gap-1 text-sm text-white/70 hover:text-white transition">
                    Details <ChevronDown className="w-4 h-4" />
                  </button>
                </div>

                <div className="mt-4">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <StatWithTTS label="Works taken up" value={district.Total_No_of_Works_Takenup} />
                    <StatWithTTS label="GPs NIL exp" value={district.Number_of_GPs_with_NIL_exp} />
                  </div>

                  <div className="mt-3 ml-4 border-l border-white/6 pl-4">
                    <StatWithTTS label="- Completed" value={district.Number_of_Completed_Works} />
                    <StatWithTTS label="- Ongoing" value={district.Number_of_Ongoing_Works} />
                  </div>
                </div>
              </div>
            </div>

            {/* 100-Day & Remarks */}
            <div className="w-full rounded-2xl border border-white/8 bg-white/4 p-4 sm:p-6 lg:p-8 shadow-lg overflow-visible max-w-none">
              {/* header: title only (removed top-right "details") */}
              <div className="mb-4">
                <h3 className="text-lg sm:text-xl font-semibold">{/* Section title */}</h3>
              </div>
              {/* body: allow wrapping and vertical overflow; use horizontal scroll only for extremely wide tables */}
              <div className="w-full overflow-visible">
                {/* make sure any table inside uses w-full and normal wrapping */}
                <div className="flex items-start justify-between">
                  <div className="flex items-center gap-3">
                    <div className="p-2 rounded-lg bg-white/6">
                      <CalendarDays className="w-5 h-5 text-rose-300" />
                    </div>
                    <div>
                      <h3 className="text-lg font-semibold">100-Day & Remarks</h3>
                      <p className="text-sm text-white/70">Hundred day completions & payment timelines</p>
                    </div>
                  </div>
                  <button onClick={() => toggleSection("hundred")} className="flex items-center gap-1 text-sm text-white/70 hover:text-white transition">
                    Details <ChevronDown className="w-4 h-4" />
                  </button>
                </div>

                <div className="mt-4 grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <StatWithTTS label="HHs 100 days" value={district.Total_No_of_HHs_completed_100_Days_of_Wage_Employment} />
                  <StatWithTTS label="% payments <15d" value={`${district.percentage_payments_gererated_within_15_days}%`} />
                </div>

                {district.Remarks && district.Remarks.trim().toUpperCase() !== "NA" && (
                  <div className="mt-3 p-3 rounded-md bg-white/3 border border-white/6">
                    <p className="text-sm italic text-white/85">{district.Remarks}</p>
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Right column = compact insights */}
          <aside className="space-y-6">
            {/* Small summary card */}
            <div className="w-full rounded-2xl border border-white/8 bg-white/4 p-4 sm:p-6 lg:p-8 shadow-lg overflow-visible max-w-none">
              <div className="mb-3">
                <h4 className="text-sm sm:text-base font-medium break-words whitespace-normal">{/* Card title */}</h4>
              </div>
              <div className="w-full overflow-visible">
                <div className="mt-4 grid grid-cols-1 gap-3">
                  <SummaryCard imageSrc="/icons/workers.png" title="Active Workers" value={district.Total_No_of_Active_Workers} alt="workers" />
                  <SummaryCard imageSrc="/icons/household.png" title="Households" value={district.Total_Households_Worked} alt="households" />
                  <SummaryCard imageSrc="/icons/expenditure.png" title="Expenditure" value={`₹${formatNumber(Number(district.Total_Exp) || 0, true)}`} alt="money" />
                </div>
              </div>
            </div>

            {/* Social & composition */}
            <div className="w-full rounded-2xl border border-white/8 bg-white/4 p-4 sm:p-6 lg:p-8 shadow-lg overflow-visible max-w-none">
              <div className="flex items-center gap-3">
                <div className="p-2 rounded bg-white/6">
                  <FileText className="w-5 h-5 text-indigo-300" />
                </div>
                <div>
                  <h4 className="text-sm font-semibold">Social Composition</h4>
                  <p className="text-xs text-white/70">Person-days by group</p>
                </div>
              </div>

              <div className="mt-4 grid grid-cols-1 gap-2">
                <StatWithTTS label="SC persondays" value={district.SC_persondays} />
                <StatWithTTS label="ST persondays" value={district.ST_persondays} />
                <StatWithTTS label="Women persondays" value={district.Women_Persondays} />
              </div>
            </div>

            {/* Small placeholder for chart or comparison */}
            <div className="w-full rounded-2xl border border-white/8 bg-white/4 p-4 sm:p-6 lg:p-8 shadow-lg overflow-visible max-w-none">
              <h4 className="text-sm font-semibold">Trends</h4>
              <p className="text-xs text-white/70 mt-1">(Add charts here — e.g., small sparkline or mini-bar)</p>
              <div className="mt-3 h-28 rounded-md bg-white/5 flex items-center justify-center text-xs text-white/50">
                Mini chart placeholder
              </div>
            </div>
          </aside>
        </div>
      </div>

      {/* Overlays */}
      {showHistory && (
        <ViewHistory
          districtName={district.district_name}
          districtRecordsMap={districtRecordsMap}
          onClose={() => setShowHistory(false)}
        />
      )}
      {showCompare && (
        <div className="fixed inset-0 z-50 bg-slate-900/90 backdrop-blur-md flex items-start justify-center p-6">
          <div className="w-full h-full bg-transparent">
            <div className="w-full h-full bg-gradient-to-br from-slate-800/50 via-emerald-900/30 to-slate-900/50 rounded-xl overflow-auto">
              <CompareView
                states={selectedState ? [selectedState] : states}
                districts={districts}
                districtRecordsMap={districtRecordsMap}
                onClose={() => setShowCompare(false)}
              />
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default DynamicTable;
