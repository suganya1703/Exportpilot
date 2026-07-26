import React, { useState } from 'react'
import { MARKET_DATA, CATEGORIES } from '../../data/mockData'
import { IconTrendingUp, IconTrendingDown, IconMinus, IconGlobe } from '../ui/Icons'

function TrendIcon({ trend }) {
  if (trend === 'up') return <IconTrendingUp className="w-4 h-4 text-emerald-600" />
  if (trend === 'down') return <IconTrendingDown className="w-4 h-4 text-rose-500" />
  return <IconMinus className="w-4 h-4 text-slate-400" />
}

export default function MarketsSection() {
  const [activeCategory, setActiveCategory] = useState('Food Processing & Spices')

  const markets = MARKET_DATA[activeCategory] || []

  return (
    <div className="space-y-6 animate-slide-up">
      <div>
        <h2 className="text-2xl font-extrabold text-navy-900">Market Insights</h2>
        <p className="text-slate-500 text-sm mt-0.5">AI-powered export market recommendations by product category</p>
      </div>

      {/* Category filter */}
      <div className="flex flex-wrap gap-2">
        {CATEGORIES.slice(0, -1).map(cat => (
          <button
            key={cat}
            onClick={() => setActiveCategory(cat)}
            className={`px-3 py-2 rounded-xl text-xs font-semibold transition-all border ${
              activeCategory === cat
                ? 'bg-navy-700 text-white border-navy-700'
                : 'bg-white text-slate-600 border-slate-200 hover:bg-slate-50'
            }`}
          >
            {cat}
          </button>
        ))}
      </div>

      {/* Markets */}
      <div className="space-y-4">
        {markets.map((m, idx) => (
          <div key={m.country} className="card hover:shadow-card-hover transition-all duration-200">
            <div className="flex items-start gap-4">
              <div className={`w-10 h-10 rounded-xl flex items-center justify-center text-lg flex-shrink-0 ${
                idx === 0 ? 'bg-saffron-100' : 'bg-slate-100'
              }`}>
                {m.flag}
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2 mb-2">
                  <h3 className="font-extrabold text-navy-900">{m.country}</h3>
                  <TrendIcon trend={m.trend} />
                  <span className={`text-xs font-bold ${
                    m.trend === 'up' ? 'text-emerald-600' : m.trend === 'down' ? 'text-rose-500' : 'text-slate-400'
                  }`}>{m.trendPct} YoY</span>
                  {idx === 0 && <span className="px-2 py-0.5 bg-saffron-100 text-saffron-700 text-xs font-bold rounded-full">Top Pick</span>}
                </div>

                {/* Demand bar */}
                <div className="flex items-center gap-3 mb-2">
                  <span className="text-xs text-slate-500 w-24 flex-shrink-0">Demand Score</span>
                  <div className="flex-1 h-2 bg-slate-100 rounded-full overflow-hidden">
                    <div
                      className="h-full bg-gradient-to-r from-navy-600 to-indigo-500 rounded-full"
                      style={{ width: `${m.demandScore}%` }}
                    />
                  </div>
                  <span className="text-xs font-bold text-navy-700 w-8 text-right">{m.demandScore}%</span>
                </div>

                {/* Sectors */}
                <div className="flex flex-wrap gap-1.5 mb-2">
                  {m.sectors.map(s => (
                    <span key={s} className="text-xs bg-navy-50 text-navy-700 px-2 py-0.5 rounded-lg font-medium">{s}</span>
                  ))}
                </div>

                {/* Rationale */}
                <p className="text-xs text-slate-500 leading-relaxed">💡 {m.rationale}</p>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Global map placeholder */}
      <div className="card bg-gradient-to-br from-navy-900 to-indigo-900 text-white relative overflow-hidden">
        <div className="relative z-10">
          <div className="flex items-center gap-2 mb-3">
            <IconGlobe className="w-5 h-5 text-saffron-400" />
            <h3 className="font-bold">Global Trade Heat Map</h3>
            <span className="px-2 py-0.5 bg-saffron-500/30 text-saffron-300 text-xs font-semibold rounded-full">Coming Soon</span>
          </div>
          <p className="text-white/60 text-sm">Interactive world map showing demand intensity for {activeCategory} products across 47 countries. Upgrade to Pro for access.</p>
          <button className="mt-3 px-4 py-2 bg-saffron-500 hover:bg-saffron-400 text-white font-semibold text-sm rounded-xl transition-colors">
            Upgrade to Pro →
          </button>
        </div>
        <div className="absolute right-4 top-4 text-8xl opacity-10">🗺️</div>
      </div>
    </div>
  )
}
