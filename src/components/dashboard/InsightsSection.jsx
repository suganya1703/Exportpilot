import React, { useState } from 'react'
import {
  LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  BarChart, Bar, Cell, PieChart, Pie, Legend,
} from 'recharts'
import { IconTrendingUp, IconBarChart, IconGlobe } from '../ui/Icons'

// ── Mock data ──────────────────────────────────────────────

// Readiness trend — weekly snapshots over the last 8 weeks
const READINESS_TREND = [
  { week: 'Dec 2',  avg: 14 },
  { week: 'Dec 9',  avg: 22 },
  { week: 'Dec 16', avg: 31 },
  { week: 'Dec 23', avg: 45 },
  { week: 'Jan 6',  avg: 58 },
  { week: 'Jan 13', avg: 67 },
  { week: 'Jan 20', avg: 79 },
  { week: 'Jan 27', avg: 87 },
]

// Products grouped by category (seeded + hypothetical pipeline)
const BY_CATEGORY = [
  { category: 'Textiles',    short: 'Textiles',    count: 4 },
  { category: 'Spices',      short: 'Spices',       count: 3 },
  { category: 'Handicrafts', short: 'Crafts',       count: 2 },
  { category: 'Herbal',      short: 'Herbal',       count: 2 },
  { category: 'Engineering', short: 'Engg.',        count: 1 },
  { category: 'Other',       short: 'Other',        count: 1 },
]

// Top markets aggregated across all products
const TOP_MARKETS = [
  { country: 'USA',       flag: '🇺🇸', score: 91 },
  { country: 'UAE',       flag: '🇦🇪', score: 86 },
  { country: 'Germany',   flag: '🇩🇪', score: 82 },
  { country: 'UK',        flag: '🇬🇧', score: 76 },
  { country: 'Japan',     flag: '🇯🇵', score: 71 },
  { country: 'France',    flag: '🇫🇷', score: 58 },
  { country: 'Australia', flag: '🇦🇺', score: 54 },
]

// ── Palette — stays consistent with navy/saffron/emerald theme ──
const PALETTE = ['#1e2db8', '#ff7d0e', '#10b981', '#6366f1', '#f59e0b', '#64748b']

// ── Custom tooltip shared style ──────────────────────────
function ChartTooltip({ active, payload, label, unit = '' }) {
  if (!active || !payload?.length) return null
  return (
    <div className="bg-white border border-slate-200 rounded-xl shadow-card px-3 py-2 text-xs">
      {label && <p className="font-semibold text-slate-600 mb-1">{label}</p>}
      {payload.map((p, i) => (
        <p key={i} className="font-bold" style={{ color: p.color || p.fill }}>
          {p.name ? `${p.name}: ` : ''}{p.value}{unit}
        </p>
      ))}
    </div>
  )
}

// ── Chart 1 — Readiness Trend (Line) ─────────────────────
function ReadinessTrendChart() {
  return (
    <div className="card">
      <div className="flex items-start justify-between gap-2 mb-5">
        <div>
          <div className="flex items-center gap-2 mb-0.5">
            <IconTrendingUp className="w-4 h-4 text-navy-600" />
            <h3 className="font-bold text-navy-900 text-sm">Export Readiness Trend</h3>
          </div>
          <p className="text-xs text-slate-400">Average readiness score across all products · last 8 weeks</p>
        </div>
        <span className="flex-shrink-0 text-xs font-bold text-emerald-600 bg-emerald-50 border border-emerald-100 px-2.5 py-1 rounded-full">
          +73 pts ↑
        </span>
      </div>

      <ResponsiveContainer width="100%" height={220}>
        <LineChart data={READINESS_TREND} margin={{ top: 4, right: 8, left: -18, bottom: 0 }}>
          <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" vertical={false} />
          <XAxis
            dataKey="week"
            tick={{ fontSize: 11, fill: '#94a3b8' }}
            axisLine={false}
            tickLine={false}
          />
          <YAxis
            domain={[0, 100]}
            tick={{ fontSize: 11, fill: '#94a3b8' }}
            axisLine={false}
            tickLine={false}
            tickFormatter={v => `${v}%`}
          />
          <Tooltip content={<ChartTooltip unit="%" />} />
          <Line
            type="monotone"
            dataKey="avg"
            name="Avg Readiness"
            stroke="#1e2db8"
            strokeWidth={2.5}
            dot={{ r: 4, fill: '#1e2db8', strokeWidth: 0 }}
            activeDot={{ r: 6, fill: '#ff7d0e', strokeWidth: 0 }}
          />
        </LineChart>
      </ResponsiveContainer>

      {/* Summary row */}
      <div className="grid grid-cols-3 gap-3 mt-4 pt-4 border-t border-slate-100">
        {[
          { label: 'Starting Score', value: '14%' },
          { label: 'Current Score',  value: '87%' },
          { label: 'Products Ready', value: '1 / 3'  },
        ].map(({ label, value }) => (
          <div key={label} className="text-center">
            <p className="text-base font-extrabold text-navy-800">{value}</p>
            <p className="text-xs text-slate-400 mt-0.5">{label}</p>
          </div>
        ))}
      </div>
    </div>
  )
}

// ── Chart 2 — Products by Category ───────────────────────
const VIEW_OPTIONS = ['Bar', 'Pie']

function CategoryChart() {
  const [view, setView] = useState('Bar')

  return (
    <div className="card">
      <div className="flex items-start justify-between gap-2 mb-5">
        <div>
          <div className="flex items-center gap-2 mb-0.5">
            <IconBarChart className="w-4 h-4 text-saffron-600" />
            <h3 className="font-bold text-navy-900 text-sm">Products by Category</h3>
          </div>
          <p className="text-xs text-slate-400">Distribution of your registered products</p>
        </div>
        {/* Toggle */}
        <div className="flex gap-1 bg-slate-100 p-0.5 rounded-lg flex-shrink-0">
          {VIEW_OPTIONS.map(o => (
            <button
              key={o}
              onClick={() => setView(o)}
              className={`px-2.5 py-1 rounded-md text-xs font-semibold transition-all ${
                view === o ? 'bg-white text-navy-700 shadow-sm' : 'text-slate-500 hover:text-slate-700'
              }`}
            >
              {o}
            </button>
          ))}
        </div>
      </div>

      {view === 'Bar' ? (
        <ResponsiveContainer width="100%" height={220}>
          <BarChart data={BY_CATEGORY} margin={{ top: 4, right: 8, left: -18, bottom: 0 }} barSize={28}>
            <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" vertical={false} />
            <XAxis
              dataKey="short"
              tick={{ fontSize: 11, fill: '#94a3b8' }}
              axisLine={false}
              tickLine={false}
            />
            <YAxis
              allowDecimals={false}
              tick={{ fontSize: 11, fill: '#94a3b8' }}
              axisLine={false}
              tickLine={false}
            />
            <Tooltip content={<ChartTooltip />} />
            <Bar dataKey="count" name="Products" radius={[6, 6, 0, 0]}>
              {BY_CATEGORY.map((_, i) => (
                <Cell key={i} fill={PALETTE[i % PALETTE.length]} />
              ))}
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      ) : (
        <ResponsiveContainer width="100%" height={220}>
          <PieChart>
            <Pie
              data={BY_CATEGORY}
              dataKey="count"
              nameKey="short"
              cx="50%"
              cy="50%"
              innerRadius={55}
              outerRadius={90}
              paddingAngle={3}
              strokeWidth={0}
            >
              {BY_CATEGORY.map((_, i) => (
                <Cell key={i} fill={PALETTE[i % PALETTE.length]} />
              ))}
            </Pie>
            <Tooltip content={<ChartTooltip />} />
            <Legend
              iconType="circle"
              iconSize={8}
              formatter={(value) => <span className="text-xs text-slate-600 font-medium">{value}</span>}
            />
          </PieChart>
        </ResponsiveContainer>
      )}

      {/* Total */}
      <div className="mt-4 pt-4 border-t border-slate-100 flex items-center justify-between">
        <p className="text-xs text-slate-400">Total products registered</p>
        <p className="text-base font-extrabold text-navy-800">
          {BY_CATEGORY.reduce((s, c) => s + c.count, 0)}
        </p>
      </div>
    </div>
  )
}

// ── Chart 3 — Top Markets (Horizontal Bar) ────────────────
function TopMarketsChart() {
  return (
    <div className="card">
      <div className="flex items-start justify-between gap-2 mb-5">
        <div>
          <div className="flex items-center gap-2 mb-0.5">
            <IconGlobe className="w-4 h-4 text-emerald-600" />
            <h3 className="font-bold text-navy-900 text-sm">Top Recommended Markets</h3>
          </div>
          <p className="text-xs text-slate-400">AI demand score aggregated across all product categories</p>
        </div>
      </div>

      {/* Custom horizontal bars — keeps things perfectly flat + minimal */}
      <div className="space-y-3">
        {TOP_MARKETS.map((m, i) => (
          <div key={m.country} className="flex items-center gap-3">
            {/* Flag + name */}
            <div className="w-24 flex items-center gap-1.5 flex-shrink-0">
              <span className="text-base leading-none">{m.flag}</span>
              <span className="text-xs font-semibold text-slate-700 truncate">{m.country}</span>
            </div>
            {/* Bar */}
            <div className="flex-1 h-6 bg-slate-100 rounded-full overflow-hidden">
              <div
                className="h-full rounded-full flex items-center justify-end pr-2 transition-all duration-700"
                style={{
                  width: `${m.score}%`,
                  backgroundColor: PALETTE[i % PALETTE.length],
                  opacity: 0.85 + (0.15 * (1 - i / TOP_MARKETS.length)),
                }}
              >
                <span className="text-white text-xs font-bold leading-none">{m.score}</span>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Legend note */}
      <p className="text-xs text-slate-400 mt-5 pt-4 border-t border-slate-100">
        Score = composite of demand volume, growth trend, and buyer sector diversity. Max 100.
      </p>
    </div>
  )
}

// ── Main section export ───────────────────────────────────
export default function InsightsSection() {
  return (
    <div className="space-y-6 animate-slide-up">
      {/* Header */}
      <div>
        <h2 className="text-2xl font-extrabold text-navy-900">Insights</h2>
        <p className="text-slate-500 text-sm mt-0.5">
          Visual summary of your export progress, product mix, and market opportunities
        </p>
      </div>

      {/* KPI strip */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        {[
          { label: 'Avg Readiness',    value: '87%',  delta: '+73 pts',  color: 'text-emerald-600' },
          { label: 'Categories',       value: '6',    delta: 'Active',   color: 'text-navy-600'    },
          { label: 'Top Market',       value: 'USA',  delta: '91 score', color: 'text-saffron-600' },
          { label: 'Markets Tracked',  value: '47',   delta: 'Countries',color: 'text-indigo-600'  },
        ].map(({ label, value, delta, color }) => (
          <div key={label} className="card py-4 text-center">
            <p className={`text-2xl font-extrabold ${color}`}>{value}</p>
            <p className="text-xs font-semibold text-slate-600 mt-0.5">{label}</p>
            <p className="text-xs text-slate-400">{delta}</p>
          </div>
        ))}
      </div>

      {/* Charts */}
      <ReadinessTrendChart />

      <div className="grid sm:grid-cols-2 gap-6">
        <CategoryChart />
        <TopMarketsChart />
      </div>
    </div>
  )
}
