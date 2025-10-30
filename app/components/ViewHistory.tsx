"use client"

import React, { useMemo, useState } from "react"
import {
  LineChart,
  Line,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  CartesianGrid,
  Legend,
} from "recharts"
import { Info, ArrowLeft, Menu, X } from "lucide-react"
import type { MGNREGADistrictRecord } from "../../models/mgnrega"

interface ViewHistoryProps {
  districtName: string
  districtRecordsMap: { [districtName: string]: MGNREGADistrictRecord[] }
  onClose: () => void
}

const monthOrder = ["Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec", "Jan", "Feb", "Mar"]

// ===== Reusable Card =====
interface SummaryCardProps {
  label: string
  value?: number | string
  icon?: React.ReactNode
}

const SummaryCard: React.FC<SummaryCardProps> = ({ label, value, icon }) => (
  <div className="relative overflow-hidden rounded-2xl border border-white/10 bg-white/10 backdrop-blur-md shadow-lg p-4 hover:bg-white/20 transition">
    <div className="flex flex-col items-center gap-1">
      <p className="text-sm text-white/70 flex items-center justify-center gap-1">
        {icon} {label}
      </p>
      <p className="text-2xl sm:text-3xl font-mono font-semibold text-white">{value ?? "-"}</p>
    </div>
  </div>
)

// ===== Formatters =====
const formatLakh = (value?: number | string) => {
  if (value == null) return "-"
  const num = typeof value === "string" ? Number.parseFloat(value) : value
  return `${num.toLocaleString("en-IN", { minimumFractionDigits: 2, maximumFractionDigits: 2 })} Lakh`
}

const formatInteger = (value?: number | string) => (value != null ? Number(value).toLocaleString("en-IN") : "-")

// ===== Tabs Configuration =====
const tabCardsConfig = {
  workProgress: [
    { label: "Completed Works", key: "Number_of_Completed_Works" },
    { label: "Ongoing Works", key: "Number_of_Ongoing_Works" },
    { label: "Total Works Taken Up", key: "Total_No_of_Works_Takenup" },
  ],
  budgetSpend: [
    { label: "Approved Budget", key: "Approved_Labour_Budget" },
    { label: "Actual Spend", key: "Total_Exp" },
    { label: "Wages", key: "Wages" },
  ],
  wageTrend: [
    { label: "Average Wage Rate", key: "Average_Wage_rate_per_day_per_person" },
    { label: "Total Individuals Worked", key: "Total_Individuals_Worked" },
    { label: "Differently Abled Worked", key: "Differently_abled_persons_worked" },
  ],
  workerComposition: [
    { label: "Women", key: "Women_Persondays" },
    { label: "SC", key: "SC_persondays" },
    { label: "ST", key: "ST_persondays" },
  ],
  financialBreakdown: [
    { label: "Total Exp", key: "Total_Exp" },
    { label: "Admin Exp", key: "Total_Adm_Expenditure" },
    { label: "Wages", key: "Wages" },
  ],
} as const

// ===== Component =====
const ViewHistory: React.FC<ViewHistoryProps> = ({ districtName, districtRecordsMap, onClose }) => {
  const [activeTab, setActiveTab] = useState<keyof typeof tabCardsConfig>("workProgress")
  const [mobileNavOpen, setMobileNavOpen] = useState(false)

  const historyData = useMemo(() => {
    const recs = districtRecordsMap[districtName] || []
    return [...recs].sort((a, b) => monthOrder.indexOf(a.month) - monthOrder.indexOf(b.month))
  }, [districtName, districtRecordsMap])

  if (!historyData.length) {
    return (
      <div className="fixed inset-0 bg-black/60 z-50 flex items-center justify-center p-6">
        <div className="bg-white/10 backdrop-blur-md border border-white/10 rounded-xl p-8 text-center text-white">
          <p className="text-lg font-semibold mb-4">No data available for {districtName}.</p>
          <button
            onClick={onClose}
            className="bg-gradient-to-r from-blue-500 to-indigo-600 hover:opacity-90 text-white px-6 py-2 rounded-lg text-base font-medium"
          >
            Close
          </button>
        </div>
      </div>
    )
  }

  const latest = historyData[historyData.length - 1]

  return (
    <div className="fixed inset-0 z-50 overflow-hidden">
      <div className="absolute inset-0 bg-gradient-to-br from-slate-900 via-emerald-900 to-black" />

      {/* Mobile navigation drawer */}
      {mobileNavOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <div className="fixed inset-0 bg-black/50" onClick={() => setMobileNavOpen(false)} />
          <div className="relative bg-slate-900 w-72 p-4 backdrop-blur-md">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-semibold text-white">Menu</h3>
              <button
                onClick={() => setMobileNavOpen(false)}
                className="p-2 rounded bg-white/10 hover:bg-white/20"
                aria-label="close menu"
              >
                <X size={16} />
              </button>
            </div>

            <div className="space-y-2">
              {Object.keys(tabCardsConfig).map((tab) => (
                <button
                  key={tab}
                  onClick={() => {
                    setActiveTab(tab as any)
                    setMobileNavOpen(false)
                  }}
                  className={`w-full text-left px-3 py-2 rounded-lg font-medium transition-all duration-200 ${
                    activeTab === tab
                      ? "bg-gradient-to-r from-emerald-500 to-teal-600 text-white shadow-lg"
                      : "text-white/70 hover:bg-white/10"
                  }`}
                >
                  {tab.replace(/([A-Z])/g, " $1").replace(/^./, (s) => s.toUpperCase())}
                </button>
              ))}
            </div>
          </div>
        </div>
      )}

      <div className="relative h-full flex flex-col">
                {/* Header */}
                <header className="sticky top-0 z-10 flex items-center gap-3 px-5 py-3 bg-gradient-to-r from-emerald-600 to-teal-700 shadow-lg">
          {/* Mobile menu button (opens nav) */}
          <button
            onClick={() => setMobileNavOpen(true)}
            className="p-2 rounded-full bg-white/10 hover:bg-white/20 transition lg:hidden"
            aria-label="open menu"
          >
            <Menu size={18} />
          </button>

          <button
            onClick={onClose}
            className="p-2 rounded-full bg-white/10 hover:bg-white/20 transition"
            aria-label="back"
          >
            <ArrowLeft size={18} />
          </button>

          <h2 className="text-lg sm:text-xl font-semibold tracking-wide">{districtName} — Insights</h2>
        </header>

        {/* Body */}
        <div className="flex flex-1 overflow-hidden">
          {/* Sidebar */}
          <aside className="hidden lg:flex flex-col gap-4 border-r border-white/10 bg-white/5 backdrop-blur-lg p-4 w-72">
            <div className="space-y-2">
              {Object.keys(tabCardsConfig).map((tab) => (
                <button
                  key={tab}
                  onClick={() => setActiveTab(tab as any)}
                  className={`w-full text-left px-3 py-2 rounded-lg font-medium transition-all duration-200 ${
                    activeTab === tab
                      ? "bg-gradient-to-r from-emerald-500 to-teal-600 text-white shadow-lg"
                      : "text-white/70 hover:bg-white/10"
                  }`}
                >
                  {tab.replace(/([A-Z])/g, " $1").replace(/^./, (str) => str.toUpperCase())}
                </button>
              ))}
            </div>

            {/* Removed sidebar summary; cards are shown below the chart */}
          </aside>

          {/* Main section */}
          <section className="flex-1 flex flex-col overflow-y-auto p-5 space-y-6">
            {/* Mobile tabs removed to avoid duplicate nav — use top-left menu button to open the drawer */}

            {/* Summary cards moved below the chart */}

            {/* Chart */}
             <div className="rounded-2xl border border-white/10 bg-gradient-to-br from-slate-800/50 via-emerald-900/30 to-slate-900/50 backdrop-blur-md shadow-lg p-6">
              <ResponsiveContainer width="100%" height={400}>
                {activeTab === "workProgress" && (
                  <BarChart
                    data={historyData.map((r) => ({
                      month: r.month,
                      completed: Number(r.Number_of_Completed_Works),
                      ongoing: Number(r.Number_of_Ongoing_Works),
                    }))}
                  >
                    <CartesianGrid strokeDasharray="3 3" stroke="rgba(20, 184, 166, 0.1)" />
                    <XAxis dataKey="month" tick={{ fill: "#f8fafc" }} />
                    <YAxis tick={{ fill: "#f8fafc" }} />
                    <Tooltip 
                      contentStyle={{ 
                        background: "rgba(15, 23, 42, 0.9)", 
                        border: "1px solid rgba(20, 184, 166, 0.2)",
                        borderRadius: "0.5rem",
                        backdropFilter: "blur(8px)"
                      }} 
                      labelStyle={{ color: "#f8fafc" }}
                      itemStyle={{ color: "#f8fafc" }}
                    />
                    <Legend />
                    <Bar dataKey="completed" fill="#10b981" name="Completed" radius={[8, 8, 0, 0]} />
                    <Bar dataKey="ongoing" fill="#14b8a6" name="Ongoing" radius={[8, 8, 0, 0]} />
                  </BarChart>
                )}

                {activeTab === "budgetSpend" && (
                  <BarChart
                    data={historyData.map((r) => ({
                      month: r.month,
                      budget: Number(r.Approved_Labour_Budget),
                      spent: Number(r.Total_Exp),
                    }))}
                  >
                    <CartesianGrid strokeDasharray="3 3" stroke="#64748b33" />
                    <XAxis dataKey="month" tick={{ fill: "#dbeafe" }} />
                    <YAxis tick={{ fill: "#dbeafe" }} />
                    <Tooltip contentStyle={{ background: "#0b1220", border: "1px solid #334155" }} />
                    <Legend />
                    <Bar dataKey="budget" fill="#10b981" name="Budget" radius={[8, 8, 0, 0]} />
                    <Line type="monotone" dataKey="spent" stroke="#14b8a6" strokeWidth={3} name="Spent" dot={{ fill: "#14b8a6", stroke: "#0f766e", strokeWidth: 2 }} />
                  </BarChart>
                )}

                {activeTab === "wageTrend" && (
                  <LineChart
                    data={historyData.map((r) => ({
                      month: r.month,
                      wageRate: Number(r.Average_Wage_rate_per_day_per_person),
                    }))}
                  >
                    <CartesianGrid strokeDasharray="3 3" stroke="#64748b33" />
                    <XAxis dataKey="month" tick={{ fill: "#dbeafe" }} />
                    <YAxis tick={{ fill: "#dbeafe" }} />
                    <Tooltip contentStyle={{ background: "#0b1220", border: "1px solid #334155" }} />
                    <Legend />
                    <Line type="monotone" dataKey="wageRate" stroke="#10b981" strokeWidth={3} dot={{ fill: "#10b981", stroke: "#064e3b", strokeWidth: 2, r: 4 }} />
                  </LineChart>
                )}

                {activeTab === "workerComposition" && (
                  <BarChart data={historyData}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#64748b33" />
                    <XAxis dataKey="month" tick={{ fill: "#dbeafe" }} />
                    <YAxis tick={{ fill: "#dbeafe" }} />
                    <Tooltip contentStyle={{ background: "#0b1220", border: "1px solid #334155" }} />
                    <Legend />
                    <Bar dataKey="Women_Persondays" stackId="a" fill="#10b981" name="Women" />
                    <Bar dataKey="SC_persondays" stackId="a" fill="#14b8a6" name="SC" />
                    <Bar dataKey="ST_persondays" stackId="a" fill="#0d9488" name="ST" />
                  </BarChart>
                )}

                {activeTab === "financialBreakdown" && (
                  <BarChart
                    data={historyData.map((r) => ({
                      month: r.month,
                      Total_Exp: Number(r.Total_Exp),
                      Admin_Exp: Number(r.Total_Adm_Expenditure),
                      Wages: Number(r.Wages),
                    }))}
                  >
                    <CartesianGrid strokeDasharray="3 3" stroke="#64748b33" />
                    <XAxis dataKey="month" tick={{ fill: "#dbeafe" }} />
                    <YAxis tick={{ fill: "#dbeafe" }} />
                    <Tooltip contentStyle={{ background: "#0b1220", border: "1px solid #334155" }} />
                    <Legend />
                    <Bar dataKey="Total_Exp" fill="#10b981" name="Total Exp" />
                    <Bar dataKey="Admin_Exp" fill="#14b8a6" name="Admin Exp" />
                    <Bar dataKey="Wages" fill="#0d9488" name="Wages" />
                  </BarChart>
                )}
              </ResponsiveContainer>
            </div>
             {/* Summary row below chart (all screens) */}
             <div className="mt-4 grid grid-cols-1 sm:grid-cols-3 gap-3">
               {tabCardsConfig[activeTab].map((card) => (
                 <SummaryCard
                   key={card.key}
                   label={card.label}
                   value={
                     activeTab === "budgetSpend" || activeTab === "financialBreakdown"
                       ? formatLakh(latest[card.key])
                       : formatInteger(latest[card.key])
                   }
                   icon={<Info size={14} />}
                 />
               ))}
             </div>
          </section>
        </div>
      </div>
    </div>
  )
}

export default ViewHistory
