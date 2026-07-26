import React from 'react'
import { useApp } from '../../context/AppContext'
import {
  IconPackage, IconFileText, IconGlobe, IconZap, IconArrowRight,
  IconTrendingUp, IconCheckCircle, IconPlus
} from '../ui/Icons'
import { MARKET_DATA } from '../../data/mockData'

function StatCard({ icon: Icon, label, value, sub, color }) {
  return (
    <div className="card flex items-center gap-4">
      <div className={`w-12 h-12 rounded-xl ${color} flex items-center justify-center flex-shrink-0`}>
        <Icon className="w-6 h-6" />
      </div>
      <div>
        <p className="text-2xl font-extrabold text-navy-900">{value}</p>
        <p className="text-sm font-medium text-slate-600">{label}</p>
        {sub && <p className="text-xs text-slate-400 mt-0.5">{sub}</p>}
      </div>
    </div>
  )
}

function MiniGauge({ score }) {
  const r = 20
  const circ = 2 * Math.PI * r
  const offset = circ * (1 - score / 100)
  return (
    <div className="relative w-14 h-14">
      <svg viewBox="0 0 44 44" className="w-14 h-14 -rotate-90">
        <circle cx="22" cy="22" r={r} fill="none" stroke="#e2e8f0" strokeWidth="4" />
        <circle
          cx="22" cy="22" r={r}
          fill="none"
          stroke="#10b981"
          strokeWidth="4"
          strokeLinecap="round"
          strokeDasharray={circ}
          strokeDashoffset={offset}
        />
      </svg>
      <div className="absolute inset-0 flex items-center justify-center">
        <span className="text-xs font-extrabold text-navy-800">{score}%</span>
      </div>
    </div>
  )
}

export default function OverviewSection() {
  const { products, stats, setActivePage, setWizardStep, setActiveSection } = useApp()

  const recentProducts = products.slice(0, 4)
  const topMarkets = MARKET_DATA['Food Processing & Spices'].slice(0, 3)

  return (
    <div className="space-y-8 animate-slide-up">
      {/* Welcome banner */}
      <div className="gradient-card-navy rounded-2xl p-6 text-white flex flex-col sm:flex-row sm:items-center gap-4">
        <div className="flex-1">
          <p className="text-white/70 text-sm mb-1">Good morning 👋</p>
          <h2 className="text-2xl font-extrabold mb-1">Welcome back, Rajan!</h2>
          <p className="text-white/70 text-sm">You have 1 product in progress. Continue your export journey.</p>
        </div>
        <button
          onClick={() => { setWizardStep(1); setActivePage('wizard') }}
          className="flex-shrink-0 flex items-center gap-2 px-5 py-3 bg-saffron-500 hover:bg-saffron-400 text-white font-bold rounded-xl transition-colors shadow-sm"
        >
          <IconPlus className="w-4 h-4" />
          New Product
        </button>
      </div>

      {/* Stats */}
      <div>
        <h3 className="text-lg font-bold text-navy-900 mb-4">Overview</h3>
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          <StatCard icon={IconPackage}  label="Total Products"      value={stats.total}            sub={`${products.filter(p=>p.status==='Export Ready').length} export ready`} color="bg-navy-100 text-navy-700" />
          <StatCard icon={IconFileText} label="Documents Generated"  value={stats.docsGenerated}   sub="Commercial, Packing, CoO"  color="bg-purple-100 text-purple-700" />
          <StatCard icon={IconGlobe}    label="Markets Identified"   value={stats.marketsIdentified} sub="Across 5 continents"      color="bg-cyan-100 text-cyan-700" />
          <StatCard icon={IconZap}      label="Overall Readiness"    value={`${stats.avgReadiness}%`} sub="Avg. across all products" color="bg-saffron-100 text-saffron-700" />
        </div>
      </div>

      {/* Recent products + top markets */}
      <div className="grid lg:grid-cols-2 gap-6">
        {/* Recent products */}
        <div className="card">
          <div className="flex items-center justify-between mb-4">
            <h3 className="font-bold text-navy-900">My Products</h3>
            <button
              onClick={() => setActiveSection('products')}
              className="text-sm text-navy-600 hover:text-navy-800 font-semibold flex items-center gap-1"
            >
              View all <IconArrowRight className="w-3 h-3" />
            </button>
          </div>
          <div className="space-y-3">
            {recentProducts.map(p => (
              <div key={p.id} className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-slate-100 flex items-center justify-center flex-shrink-0">
                  <IconPackage className="w-5 h-5 text-slate-500" />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="font-semibold text-slate-800 text-sm truncate">{p.name}</p>
                  <p className="text-xs text-slate-400">{p.origin || '—'} · {p.category}</p>
                </div>
                <div className="flex items-center gap-2 flex-shrink-0">
                  <MiniGauge score={p.readiness} />
                  <span className={`text-xs font-semibold px-2 py-1 rounded-full ${
                    p.status === 'Export Ready' ? 'bg-emerald-100 text-emerald-700' :
                    p.status === 'In Progress' ? 'bg-saffron-100 text-saffron-700' :
                    'bg-slate-100 text-slate-500'
                  }`}>
                    {p.status}
                  </span>
                </div>
              </div>
            ))}
          </div>
          <button
            onClick={() => { setWizardStep(1); setActivePage('wizard') }}
            className="w-full mt-4 py-2.5 border-2 border-dashed border-navy-200 hover:border-navy-400 text-navy-600 hover:text-navy-800 font-semibold text-sm rounded-xl flex items-center justify-center gap-2 transition-colors"
          >
            <IconPlus className="w-4 h-4" />
            Register another product
          </button>
        </div>

        {/* Top markets */}
        <div className="card">
          <div className="flex items-center justify-between mb-4">
            <h3 className="font-bold text-navy-900">Top Markets</h3>
            <button
              onClick={() => setActiveSection('markets')}
              className="text-sm text-navy-600 hover:text-navy-800 font-semibold flex items-center gap-1"
            >
              View all <IconArrowRight className="w-3 h-3" />
            </button>
          </div>
          <div className="space-y-3">
            {topMarkets.map((m, i) => (
              <div key={m.country} className="flex items-center gap-3">
                <div className="text-2xl flex-shrink-0 w-8 text-center">{m.flag}</div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center justify-between mb-1">
                    <p className="font-semibold text-slate-800 text-sm">{m.country}</p>
                    <span className="text-xs font-bold text-emerald-600">{m.demandScore}%</span>
                  </div>
                  <div className="h-1.5 bg-slate-100 rounded-full overflow-hidden">
                    <div
                      className="h-full bg-gradient-to-r from-navy-500 to-indigo-400 rounded-full"
                      style={{ width: `${m.demandScore}%` }}
                    />
                  </div>
                  <p className="text-xs text-slate-400 mt-1 truncate">{m.sectors.slice(0,2).join(' · ')}</p>
                </div>
                <div className="flex-shrink-0">
                  <IconTrendingUp className="w-4 h-4 text-emerald-500" />
                </div>
              </div>
            ))}
          </div>
          <div className="mt-4 p-3 bg-blue-50 rounded-xl border border-blue-100">
            <p className="text-xs text-blue-700 font-medium">
              💡 <strong>Tip:</strong> USA demand for Indian spices grew 19% in 2024. Consider targeting American organic grocery chains.
            </p>
          </div>
        </div>
      </div>

      {/* Recent activity */}
      <div className="card">
        <h3 className="font-bold text-navy-900 mb-4">Recent Activity</h3>
        <div className="space-y-3">
          {[
            { icon: '✅', text: 'Organic Turmeric Powder — HS Code 0910.30 confirmed', time: '2 hours ago', color: 'text-emerald-600' },
            { icon: '📄', text: 'Commercial Invoice generated for Handwoven Cotton Sarees', time: '1 day ago', color: 'text-navy-600' },
            { icon: '🌍', text: 'Market analysis completed — UAE, USA, Germany identified for Sarees', time: '1 day ago', color: 'text-cyan-600' },
            { icon: '🚀', text: 'Handwoven Cotton Sarees reached Export Ready status (96/100)', time: '2 days ago', color: 'text-saffron-600' },
          ].map((a, i) => (
            <div key={i} className="flex items-start gap-3 text-sm">
              <span className="flex-shrink-0 mt-0.5">{a.icon}</span>
              <p className={`flex-1 font-medium ${a.color}`}>{a.text}</p>
              <span className="text-xs text-slate-400 flex-shrink-0 whitespace-nowrap">{a.time}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}
