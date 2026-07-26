import React, { useState, useEffect } from 'react'
import { useApp } from '../../context/AppContext'
import { IconCheckCircle, IconTruck, IconMessageCircle, IconArrowRight, IconDownload, IconZap } from '../ui/Icons'
import CostCalculator from './CostCalculator'
import ComplianceChecklist from './ComplianceChecklist'
import BuyerMatchmaking from './BuyerMatchmaking'
import GovSchemes from './GovSchemes'

const CHECKLIST_ITEMS = [
  { id: 'hs',      label: 'HS Code Confirmed',          desc: 'AI-verified and accepted by you' },
  { id: 'docs',    label: 'Export Documents Generated',  desc: 'Commercial Invoice, Packing List, Certificate of Origin' },
  { id: 'catalog', label: 'Multilingual Catalog Ready',  desc: '5 language versions: EN, AR, FR, ES, DE' },
  { id: 'markets', label: 'Target Markets Identified',   desc: 'Top 3–5 markets ranked by demand and growth' },
]

const TABS = [
  { id: 'summary',    label: '✅ Summary' },
  { id: 'calculator', label: '🧮 Cost Calculator' },
  { id: 'compliance', label: '📋 Compliance' },
  { id: 'buyers',     label: '🤝 Buyers' },
  { id: 'schemes',    label: '🏛️ Schemes' },
]

function CircularGauge({ score, animated }) {
  const r = 54
  const circ = 2 * Math.PI * r
  const offset = circ * (1 - (animated ? score / 100 : 0))
  return (
    <div className="relative w-44 h-44">
      <svg viewBox="0 0 120 120" className="w-44 h-44 -rotate-90">
        <circle cx="60" cy="60" r={r} fill="none" stroke="#e2e8f0" strokeWidth="10" />
        <circle cx="60" cy="60" r={r} fill="none" stroke="url(#gauge-grad)" strokeWidth="10"
          strokeLinecap="round" strokeDasharray={circ} strokeDashoffset={offset}
          style={{ transition: 'stroke-dashoffset 1.5s cubic-bezier(0.16,1,0.3,1)' }} />
        <defs>
          <linearGradient id="gauge-grad" x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="#10b981" /><stop offset="100%" stopColor="#059669" />
          </linearGradient>
        </defs>
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center">
        <span className="text-4xl font-extrabold text-navy-900">{animated ? score : 0}</span>
        <span className="text-sm font-semibold text-slate-500">/ 100</span>
        <span className="text-xs font-bold text-emerald-600 mt-0.5">Readiness</span>
      </div>
    </div>
  )
}

export default function Step6Ready() {
  const { currentProduct, setActivePage, setActiveSection } = useApp()
  const [animated, setAnimated] = useState(false)
  const [checkedItems, setCheckedItems] = useState([])
  const [activeTab, setActiveTab] = useState('summary')

  const score = currentProduct?.readiness || 92
  const category = currentProduct?.category || 'Other'

  useEffect(() => { const t = setTimeout(() => setAnimated(true), 300); return () => clearTimeout(t) }, [])

  useEffect(() => {
    if (!animated) return
    CHECKLIST_ITEMS.forEach((item, i) => {
      setTimeout(() => setCheckedItems(prev => [...prev, item.id]), i * 300 + 600)
    })
  }, [animated])

  return (
    <div className="space-y-6 animate-slide-up">
      {/* Header */}
      <div className="text-center py-4">
        <div className="text-5xl mb-3 animate-bounce">🎉</div>
        <h1 className="text-2xl font-extrabold text-navy-900 mb-2">
          {currentProduct?.name} is Export Ready!
        </h1>
        <p className="text-slate-500 max-w-md mx-auto">
          All 6 steps complete. Explore your cost calculator, compliance checklist, buyer matches, and eligible government schemes below.
        </p>
      </div>

      {/* Tab bar */}
      <div className="flex gap-1.5 overflow-x-auto pb-1">
        {TABS.map(tab => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id)}
            className={`flex-shrink-0 px-4 py-2.5 rounded-xl text-sm font-semibold whitespace-nowrap transition-all border ${
              activeTab === tab.id
                ? 'bg-navy-700 text-white border-navy-700 shadow-sm'
                : 'bg-white text-slate-600 border-slate-200 hover:bg-slate-50'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* ── TAB: Summary ── */}
      {activeTab === 'summary' && (
        <div className="space-y-6">
          {/* Score + checklist */}
          <div className="card">
            <div className="flex flex-col sm:flex-row items-center gap-8">
              <div className="flex flex-col items-center gap-2 flex-shrink-0">
                <CircularGauge score={score} animated={animated} />
                <span className={`px-4 py-1.5 rounded-full text-sm font-bold ${score >= 85 ? 'bg-emerald-100 text-emerald-700' : score >= 60 ? 'bg-saffron-100 text-saffron-700' : 'bg-slate-100 text-slate-600'}`}>
                  {score >= 85 ? '🟢 Excellent' : score >= 60 ? '🟡 Good' : '🔴 Needs Work'}
                </span>
              </div>
              <div className="flex-1 space-y-3 w-full">
                <h3 className="font-bold text-slate-700 text-sm uppercase tracking-wide">Export Checklist</h3>
                {CHECKLIST_ITEMS.map(item => {
                  const checked = checkedItems.includes(item.id)
                  return (
                    <div key={item.id} className={`flex items-start gap-3 p-3 rounded-xl border transition-all duration-500 ${checked ? 'bg-emerald-50 border-emerald-200' : 'bg-slate-50 border-slate-100'}`}>
                      <div className={`flex-shrink-0 w-6 h-6 rounded-full flex items-center justify-center transition-all duration-300 ${checked ? 'bg-emerald-500 text-white' : 'bg-slate-200'}`}>
                        {checked && <span className="text-xs font-bold">✓</span>}
                      </div>
                      <div>
                        <p className={`text-sm font-semibold transition-colors ${checked ? 'text-emerald-800' : 'text-slate-400'}`}>{item.label}</p>
                        <p className={`text-xs transition-colors ${checked ? 'text-emerald-600' : 'text-slate-300'}`}>{item.desc}</p>
                      </div>
                    </div>
                  )
                })}
              </div>
            </div>
          </div>

          {/* Product summary */}
          <div className="card bg-navy-50 border-navy-100">
            <h3 className="font-bold text-navy-800 mb-3 text-sm">Product Summary</h3>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 text-sm">
              {[
                { label: 'Product',        value: currentProduct?.name },
                { label: 'Category',       value: currentProduct?.category },
                { label: 'Origin',         value: currentProduct?.origin || 'India' },
                { label: 'HS Code',        value: currentProduct?.hsCode || '—', mono: true },
                { label: 'Price',          value: currentProduct?.price },
                { label: 'Target Markets', value: currentProduct?.markets?.join(', ') || '—' },
              ].map(({ label, value, mono }) => (
                <div key={label} className="bg-white rounded-xl p-3 border border-navy-100">
                  <p className="text-xs text-slate-400 mb-0.5">{label}</p>
                  <p className={`font-semibold text-navy-800 text-xs leading-snug truncate ${mono ? 'font-mono' : ''}`}>{value || '—'}</p>
                </div>
              ))}
            </div>
          </div>

          {/* Next steps */}
          <div>
            <h3 className="font-bold text-slate-700 mb-3">Next Steps</h3>
            <div className="grid sm:grid-cols-2 gap-3">
              {[
                { icon: IconTruck,         title: 'Connect with Logistics Partner', sub: 'Compare freight forwarders, get shipping quotes',       border: 'hover:border-navy-200',    bg: 'bg-navy-100',    ic: 'text-navy-700' },
                { icon: IconMessageCircle, title: 'Talk to Export Advisor',          sub: 'Free 30-min consultation with a DGFT expert',          border: 'hover:border-saffron-200', bg: 'bg-saffron-100', ic: 'text-saffron-700' },
                { icon: IconDownload,      title: 'Download Export Package',         sub: 'All documents + catalog as a ready-to-share ZIP',      border: 'hover:border-emerald-200', bg: 'bg-emerald-100', ic: 'text-emerald-700' },
                { icon: IconZap,           title: 'List on B2B Marketplace',         sub: 'Auto-publish to IndiaMART, Alibaba, TradeIndia',       border: 'hover:border-purple-200',  bg: 'bg-purple-100',  ic: 'text-purple-700' },
              ].map(({ icon: Icon, title, sub, border, bg, ic }) => (
                <button key={title} className={`card flex items-center gap-4 hover:shadow-card-hover transition-all duration-200 border-2 border-transparent ${border} text-left`}>
                  <div className={`w-12 h-12 rounded-xl ${bg} flex items-center justify-center flex-shrink-0`}>
                    <Icon className={`w-6 h-6 ${ic}`} />
                  </div>
                  <div><p className="font-bold text-navy-800 text-sm">{title}</p><p className="text-xs text-slate-400 mt-0.5">{sub}</p></div>
                  <IconArrowRight className="w-4 h-4 text-slate-400 ml-auto flex-shrink-0" />
                </button>
              ))}
            </div>
          </div>

          <button
            onClick={() => { setActiveSection('overview'); setActivePage('dashboard') }}
            className="w-full py-4 bg-emerald-600 hover:bg-emerald-700 text-white font-bold rounded-2xl transition-all duration-200 shadow-md hover:shadow-lg flex items-center justify-center gap-2 text-base"
          >
            <IconCheckCircle className="w-5 h-5" />
            Go to My Dashboard
          </button>
        </div>
      )}

      {activeTab === 'calculator' && (
        <CostCalculator defaultCategory={category} />
      )}

      {activeTab === 'compliance' && (
        <ComplianceChecklist category={category} />
      )}

      {activeTab === 'buyers' && (
        <BuyerMatchmaking category={category} />
      )}

      {activeTab === 'schemes' && (
        <GovSchemes category={category} />
      )}
    </div>
  )
}
