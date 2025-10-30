// -------------------------
// 1) CompareView.tsx
// -------------------------
import React, { useEffect, useMemo, useState } from "react";
import { MGNREGADistrictRecord } from "../../models/mgnrega";
import { X, Check, ArrowLeft } from "lucide-react";

import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Legend,
} from "recharts";

type DistrictRecordsMap = Record<string, MGNREGADistrictRecord[]>;

interface CompareViewProps {
  states: string[];
  districts: string[]; // helper list (if you have state->districts mapping, prefer that)
  districtRecordsMap: DistrictRecordsMap; // existing cache
  fetchDistrictRecord?: (
    district: string
  ) => Promise<MGNREGADistrictRecord | null>;
  onClose: () => void;
}

const CompareView: React.FC<CompareViewProps> = ({
  states,
  districts,
  districtRecordsMap,
  fetchDistrictRecord,
  onClose,
}) => {
  const [districtA, setDistrictA] = useState("");
  const [districtB, setDistrictB] = useState("");

  const [dataA, setDataA] = useState<MGNREGADistrictRecord | null>(null);
  const [dataB, setDataB] = useState<MGNREGADistrictRecord | null>(null);

  const [expandedSections, setExpandedSections] = useState<
    Record<string, boolean>
  >({});

  // helper to read from districtRecordsMap (prefers exact match by "State - District")
  const getFromCache = (district: string) => {
    if (!district) return null;
    // attempt to find key that matches district name
    const possibleKeys = Object.keys(districtRecordsMap || {});
    for (const k of possibleKeys) {
      const arr = districtRecordsMap[k];
      const found = arr?.find((r) => r.district_name === district);
      if (found) return found;
    }
    return null;
  };

  useEffect(() => {
    let mounted = true;
    async function loadA() {
      if (!districtA) {
        setDataA(null);
        return;
      }
      const cached = getFromCache(districtA);
      if (cached) return mounted && setDataA(cached);
      if (fetchDistrictRecord) {
        const fetched = await fetchDistrictRecord(districtA);
        if (mounted) setDataA(fetched);
      }
    }
    loadA();
    return () => {
      mounted = false;
    };
  }, [districtA]);

  useEffect(() => {
    let mounted = true;
    async function loadB() {
      if (!districtB) {
        setDataB(null);
        return;
      }
      const cached = getFromCache(districtB);
      if (cached) return mounted && setDataB(cached);
      if (fetchDistrictRecord) {
        const fetched = await fetchDistrictRecord(districtB);
        if (mounted) setDataB(fetched);
      }
    }
    loadB();
    return () => {
      mounted = false;
    };
  }, [districtB]);

  // A list of grouped metrics: label, accessor for A/B and an optional format
  const metricGroups = useMemo(() => {
    return [
      {
        title: "Financial Metrics",
        metrics: [
          { key: "Total_Exp", label: "Total Expenditure (₹ in Lakh)" },
          { key: "Wages", label: "Wages (₹ in Lakh)" },
          {
            key: "Material_and_skilled_Wages",
            label: "Material & Skilled Wages (₹ in Lakh)",
          },
          { key: "Approved_Labour_Budget", label: "Approved Labour Budget" },
        ],
      },
      {
        title: "Employment Metrics",
        metrics: [
          { key: "Total_No_of_Active_Workers", label: "Active Workers" },
          { key: "Total_No_of_Workers", label: "Total Workers" },
          { key: "Total_Households_Worked", label: "Households Worked" },
          {
            key: "Average_days_of_employment_provided_per_Household",
            label: "Avg. days/HH",
          },
        ],
      },
      {
        title: "Social & Demographic",
        metrics: [
          { key: "Women_Persondays", label: "Women Persondays" },
          { key: "SC_persondays", label: "SC Persondays" },
          { key: "ST_persondays", label: "ST Persondays" },
          { key: "Total_Individuals_Worked", label: "Individuals Worked" },
        ],
      },
      {
        title: "Program Performance",
        metrics: [
          { key: "Number_of_Completed_Works", label: "Completed Works" },
          { key: "Number_of_Ongoing_Works", label: "Ongoing Works" },
          {
            key: "percentage_payments_gererated_within_15_days",
            label: "% payments <15d",
          },
          {
            key: "Total_No_of_HHs_completed_100_Days_of_Wage_Employment",
            label: "HHs 100 days",
          },
        ],
      },
    ];
  }, []);

  const isReadyToCompare = !!dataA && !!dataB;

  const formatValue = (v: any) => {
    if (v === null || v === undefined || v === "") return "—";
    if (typeof v === "number") return v.toLocaleString("en-IN");
    // sometimes fields come as strings with numbers
    const num = Number(v);
    if (!Number.isNaN(num)) return num.toLocaleString("en-IN");
    return String(v);
  };

  const compareSign = (a: any, b: any) => {
    // returns 'A'|'B'|'=' or null if cannot compare
    const na = a === null || a === undefined || a === "";
    const nb = b === null || b === undefined || b === "";
    if (na || nb) return null;
    const naNum = Number(a);
    const nbNum = Number(b);
    if (!Number.isFinite(naNum) || !Number.isFinite(nbNum))
      return naNum === nbNum ? "=" : null;
    if (naNum === nbNum) return "=";
    return naNum > nbNum ? "A" : "B";
  };

  const toggleSection = (key: string) =>
    setExpandedSections((s) => ({ ...s, [key]: !s[key] }));

  return (
    <div className="w-full min-h-screen bg-linear-to-br from-slate-900 via-emerald-900 to-black text-white">
      {/* Header */}
      <div className="sticky top-0 z-10 flex items-center gap-3 px-4 py-3 bg-gradient-to-r from-emerald-600 to-teal-700 shadow-lg">
        <button onClick={onClose} className="p-2 rounded-full bg-white/10 hover:bg-white/20 transition" aria-label="back">
          <ArrowLeft size={18} />
        </button>
        <div>
          <h2 className="text-xl font-semibold tracking-wide">Compare Districts</h2>
          <p className="text-white/70 text-xs">Select two districts to compare</p>
        </div>
      </div>

      {/* District selectors */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6 border-b border-white/10 pb-4 px-4 pt-4">
        {[
          {
            district: districtA,
            setDistrict: setDistrictA,
            data: dataA,
            label: "A",
          },
          {
            district: districtB,
            setDistrict: setDistrictB,
            data: dataB,
            label: "B",
          },
        ].map(({ district, setDistrict, data, label }) => (
          <div
            key={label}
            className="flex flex-col sm:flex-row gap-5 justify-between rounded-xl border border-white/10 bg-white/5 backdrop-blur p-4 shadow"
          >
            <DistrictSelector
              states={states}
              districts={districts}
              districtValue={district}
              onStateChange={() => {
                setDistrict("");
                label === "A" ? setDataA(null) : setDataB(null);
              }}
              onDistrictChange={(d) => setDistrict(d)}
            />
            <div className="text-sm text-white/70">
              {data ? (
                <div>
                  <div className="font-semibold">
                    {data.district_name}, {data.state_name}
                  </div>
                  <div className="text-xs text-white/60">
                    {data.month} | FY {data.fin_year}
                  </div>
                </div>
              ) : (
                <div>Select state & district</div>
              )}
            </div>
          </div>
        ))}
      </div>

      {!isReadyToCompare && (
        <div className="mx-4 p-4 rounded-lg border border-amber-400/30 bg-amber-500/10 text-sm text-amber-200">
          <p>Please select both districts.</p>
          <p className="opacity-80">( दोनों जिलों का चयन करें. )</p>
        </div>
      )}

      {isReadyToCompare && (
        <div className="space-y-6 px-4 pb-8">
          {/* Optional headline KPIs when both selected */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
            {[{
              label: "Total Exp.",
              a: Number(dataA?.Total_Exp) || 0,
              b: Number(dataB?.Total_Exp) || 0,
            }, {
              label: "Wages",
              a: Number(dataA?.Wages) || 0,
              b: Number(dataB?.Wages) || 0,
            }, {
              label: "Active Workers",
              a: Number(dataA?.Total_No_of_Active_Workers) || 0,
              b: Number(dataB?.Total_No_of_Active_Workers) || 0,
            }, {
              label: "Households Worked",
              a: Number(dataA?.Total_Households_Worked) || 0,
              b: Number(dataB?.Total_Households_Worked) || 0,
            }].map((k) => (
              <div key={k.label} className="rounded-xl border border-white/10 bg-white/5 backdrop-blur p-3">
                <div className="flex items-center justify-between text-xs text-white/70">
                  <span>{k.label}</span>
                  <span className="inline-flex items-center gap-1"><span className="h-2 w-2 rounded-full bg-emerald-400"/>A</span>
                </div>
                <div className="mt-1 flex items-baseline justify-between">
                  <span className="text-lg font-mono">{k.a.toLocaleString("en-IN")}</span>
                  <span className="px-2 py-0.5 rounded-full bg-sky-400/20 text-sky-300 text-xs">B {k.b.toLocaleString("en-IN")}</span>
                </div>
              </div>
            ))}
          </div>
          {metricGroups.map((group) => (
            <div
              key={group.title}
              className="rounded-2xl border border-white/10 bg-white/5 backdrop-blur overflow-hidden"
            >
              <button
                className="w-full px-4 py-3 flex justify-between items-center bg-white/10 hover:bg-white/15 transition"
                onClick={() => toggleSection(group.title)}
              >
                <span className="font-semibold tracking-wide">{group.title}</span>
                <span className="text-white/70">
                  {expandedSections[group.title] ? "−" : "+"}
                </span>
              </button>

              {expandedSections[group.title] && (
                <div className="p-0 border-t border-white/10 overflow-x-auto">
                  <table className="w-full text-sm min-w-[760px]">
                    <thead className="sticky top-0 bg-white/10 backdrop-blur">
                      <tr className="text-left text-white/70 text-[11px] uppercase tracking-wide">
                        <th className="px-3 py-2 font-medium">Metric</th>
                        <th className="px-3 py-2 font-medium">{districtA}</th>
                        <th className="px-3 py-2 font-medium">{districtB}</th>
                        <th className="px-3 py-2 font-medium">Better</th>
                        <th className="px-3 py-2 font-medium">Visual</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-white/10">
                      {group.metrics.map((m) => {
                        const aVal = (dataA as any)[m.key];
                        const bVal = (dataB as any)[m.key];
                        const sign = compareSign(aVal, bVal);
                        return (
                          <tr key={m.key} className="odd:bg-white/5/0 hover:bg-white/5">
                            <td className="px-3 py-2 font-medium text-white/90">{m.label}</td>
                            <td className="px-3 py-2 font-mono">
                              {formatValue(aVal)}
                            </td>
                            <td className="px-3 py-2 font-mono">
                              {formatValue(bVal)}
                            </td>
                            <td className="px-3 py-2">
                              {sign === "A" && (
                                <span className="inline-flex items-center gap-1 rounded-full bg-emerald-500/15 text-emerald-300 px-2 py-0.5">
                                  A <Check size={12} />
                                </span>
                              )}
                              {sign === "B" && (
                                <span className="inline-flex items-center gap-1 rounded-full bg-sky-500/15 text-sky-300 px-2 py-0.5">
                                  B <Check size={12} />
                                </span>
                              )}
                              {sign === "=" && (
                                <span className="text-white/60">Equal</span>
                              )}
                              {sign === null && (
                                <span className="text-white/40">—</span>
                              )}
                            </td>
                            <td className="px-3 py-2">
                              <MiniCompareBar
                                a={Number(aVal) || 0}
                                b={Number(bVal) || 0}
                              />
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          ))}

          <div className="p-4 rounded-2xl border border-white/10 bg-white/5 backdrop-blur">
            <div className="font-semibold mb-3">Quick Chart (Key metrics)</div>
            {isReadyToCompare && (
              <ResponsiveContainer width="100%" height={320}>
                <BarChart
                  data={[
                    {
                      metric: "Total Exp.",
                      A: Number(dataA?.Total_Exp) || 0,
                      B: Number(dataB?.Total_Exp) || 0,
                    },
                    {
                      metric: "Wages",
                      A: Number(dataA?.Wages) || 0,
                      B: Number(dataB?.Wages) || 0,
                    },
                    {
                      metric: "Households Worked",
                      A: Number(dataA?.Total_Households_Worked) || 0,
                      B: Number(dataB?.Total_Households_Worked) || 0,
                    },
                    {
                      metric: "Active Workers",
                      A: Number(dataA?.Total_No_of_Active_Workers) || 0,
                      B: Number(dataB?.Total_No_of_Active_Workers) || 0,
                    },
                  ]}
                  margin={{ top: 12, right: 20, left: 0, bottom: 20 }}
                >
                  <CartesianGrid strokeDasharray="3 3" stroke="#64748b33" />
                  <XAxis dataKey="metric" tick={{ fill: "#dbeafe" }} />
                  <YAxis tick={{ fill: "#dbeafe" }} />
                  <Tooltip
                    contentStyle={{ backgroundColor: "#0b1220", color: "#e6edf3", border: "1px solid #334155" }}
                    labelStyle={{ color: "#e6edf3", fontWeight: 600 }}
                  />
                  <Legend />
                  <Bar dataKey="A" name={districtA} fill="#10b981" radius={[8,8,0,0]} />
                  <Bar dataKey="B" name={districtB} fill="#14b8a6" radius={[8,8,0,0]} />
                </BarChart>
              </ResponsiveContainer>
            )}
          </div>
        </div>
      )}
    </div>
  );
};

export default CompareView;

// -------------------------
// 2) DistrictSelector Component
// -------------------------
interface DistrictSelectorProps {
  states: string[];
  districts: string[]; // fallback list; ideally you have mapping state->districts
  districtValue: string;
  onStateChange: (s: string) => void;
  onDistrictChange: (d: string) => void;
}

export const DistrictSelector: React.FC<DistrictSelectorProps> = ({
  states,
  districts,
  districtValue,
  onDistrictChange,
}) => {
  return (
    <div className="flex flex-col sm:flex-row sm:items-center gap-2">
      <select
        className="border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-800 dark:text-gray-200 px-2 py-1 rounded w-full sm:w-full"
        value={districtValue}
        onChange={(e) => onDistrictChange(e.target.value)}
      >
        <option value="">Select District</option>
        {districts.map((d) => (
          <option key={d} value={d}>
            {d}
          </option>
        ))}
      </select>
    </div>
  );
};

// -------------------------
// 3) MiniCompareBar
// -------------------------
const MiniCompareBar: React.FC<{ a: number; b: number }> = ({ a, b }) => {
  const total = a + b || 1; // avoid division by zero
  const aPct = Math.round((a / total) * 100);
  const bPct = 100 - aPct;

  // If equal, show single gray bar
  if (a === b) {
    return (
      <div
        className="w-full h-3 bg-gray-400 dark:bg-gray-600 rounded"
        title={`Equal: ${a}`}
      ></div>
    );
  }

  return (
    <div
      className="w-full h-3 bg-gray-200 dark:bg-gray-700 rounded overflow-hidden flex"
      title={`A: ${a} | B: ${b}`}
    >
      <div
        style={{ width: `${aPct}%` }}
        className="h-full bg-green-500 dark:bg-green-400"
      ></div>
      <div
        style={{ width: `${bPct}%` }}
        className="h-full bg-red-400 dark:bg-red-600"
      ></div>
    </div>
  );
};
