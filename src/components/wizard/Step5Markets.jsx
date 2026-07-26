import React, { useState, useEffect } from 'react'
import { useApp } from '../../context/AppContext'
import { MARKET_DATA } from '../../data/mockData'
import { IconTrendingUp, IconTrendingDown, IconMinus, IconArrowRight, IconBarChart } from '../ui/Icons'

function TrendIcon({ trend }) {
  if (trend === 'up') return <IconTrendingUp className="w-4 h-4 text-emerald-600" />
  if (trend === 'down') return <IconTrendingDown className="w-4 h-4 text-rose-500" />
  return <IconMinus className="w-4 h-4 text-slate-400" />
}

function DemandBar({ score, animated }) {
  return (
    <div className="flex items-center gap-3">
      <div className="flex-1 h-3 bg-slate-100 rounded-full overflow-hidden">
        <div
          className="h-full rounded-full bg-gradient-to-r from-navy-600 to-indigo-500 transition-all duration-1000 ease-out"
          style={{ width: animated ? `${score}%` : '0%' }}
        />
      </div>
      <span className="text-sm font-bold text-navy-700 w-10 text-right flex-shrink-0">{score}%</span>
    </div>
  )
}

export default function Step5Markets() {
  const { currentProduct, updateProduct, setWizardStep } = useApp()
  const [animated, setAnimated] = useState(false)
  const [selectedCountry, setSelectedCountry] = useState(null)

  const category = currentProduct?.category || 'Other'
  const markets = MARKET_DATA[category] || MARKET_DATA['Other']

  useEffect(() => {
    const t = setTimeout(() => setAnimated(true), 200)
    return () => clearTimeout(t)
  }, [])

  const handleContinue = () => {
    updateProduct(currentProduct.id, {
      status: 'Export Ready',
      markets: markets.map(m => m.country),
      readiness: 92,
    })
    setWizardStep(6)
  }

  return (
    <div className="space-y-6 animate-slide-up">
      <div className="flex items-start justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-navy-900 mb-1">Market Recommendations</h1>
          <p className="text-slate-500">
            Based on <span className="font-semibold text-navy-700">{category}</span> trade data, here are your best-fit export markets.
          </p>
        </div>
        <div className="flex-shrink-0 flex items-center gap-1.5 px-3 py-1.5 bg-navy-50 border border-navy-100 rounded-xl text-navy-700 text-xs font-semibold">
          <IconBarChart className="w-4 h-4" />
          AI Ranked
        </div>
      </div>

      {/* Market cards */}
      <div className="space-y-4">
        {markets.map((market, idx) => (
          <button
            key={market.country}
            onClick={() => setSelectedCountry(selectedCountry === market.country ? null : market.country)}
            className={`w-full card text-left transition-all duration-300 hover:shadow-card-hover cursor-pointer border-2 ${
              selectedCountry === market.country ? 'border-navy-400 bg-navy-50' : 'border-transparent'
            }`}
          >
            {/* Top row */}
            <div className="flex items-start gap-4 mb-4">
              {/* Rank badge */}
              <div className={`flex-shrink-0 w-10 h-10 rounded-xl flex items-center justify-center font-extrabold text-sm ${
                idx === 0 ? 'bg-saffron-100 text-saffron-700' :
                idx === 1 ? 'bg-slate-100 text-slate-600' :
                idx === 2 ? 'bg-amber-50 text-amber-600' :
                'bg-slate-50 text-slate-500'
              }`}>
                #{idx + 1}
              </div>

              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2 mb-1">
                  <span className="text-2xl">{market.flag}</span>
                  <h3 className="font-extrabold text-navy-900 text-lg">{market.country}</h3>
                  <div className="flex items-center gap-1">
                    <TrendIcon trend={market.trend} />
                    <span className={`text-xs font-bold ${
                      market.trend === 'up' ? 'text-emerald-600' :
                      market.trend === 'down' ? 'text-rose-500' : 'text-slate-400'
                    }`}>
                      {market.trendPct}
                    </span>
                  </div>
                  {idx === 0 && (
                    <span className="ml-auto px-2 py-0.5 bg-saffron-100 text-saffron-700 text-xs font-bold rounded-full">
                      Top Pick
                    </span>
                  )}
                </div>

                {/* Demand bar */}
                <div className="mb-2">
                  <div className="flex items-center justify-between mb-1">
                    <span className="text-xs font-semibold text-slate-500">Demand Score</span>
                  </div>
                  <DemandBar score={market.demandScore} animated={animated} />
                </div>
              </div>
            </div>

            {/* Key sectors */}
            <div className="flex flex-wrap gap-2 mb-3">
              {market.sectors.map(s => (
                <span key={s} className="px-2.5 py-1 bg-navy-50 border border-navy-100 text-navy-700 rounded-lg text-xs font-medium">
                  {s}
                </span>
              ))}
            </div>

            {/* Rationale — shown on click */}
            <div className={`overflow-hidden transition-all duration-300 ${
              selectedCountry === market.country ? 'max-h-24 opacity-100' : 'max-h-0 opacity-0'
            }`}>
              <div className="pt-3 border-t border-slate-100">
                <p className="text-sm text-slate-600 leading-relaxed">
                  💡 {market.rationale}
                </p>
              </div>
            </div>

            {selectedCountry !== market.country && (
              <p className="text-xs text-navy-500 mt-1">Click to see market rationale →</p>
            )}
          </button>
        ))}
      </div>

      {/* Insight panel */}
      <div className="card bg-gradient-to-br from-navy-50 to-indigo-50 border-navy-100">
        <h3 className="font-bold text-navy-800 mb-2 text-sm">🔍 AI Market Intelligence</h3>
        <div className="grid sm:grid-cols-3 gap-3 text-sm">
          {[
            { label: 'Avg Demand Growth', value: `+${Math.round(markets.reduce((a,m) => a + parseInt(m.trendPct), 0) / markets.length)}%` },
            { label: 'Markets Analysed', value: '47 Countries' },
            { label: 'Trade Data Source', value: 'ITC TradeMap 2024' },
          ].map(({ label, value }) => (
            <div key={label} className="bg-white/60 rounded-xl p-3">
              <p className="text-xs text-slate-500">{label}</p>
              <p className="font-extrabold text-navy-800 text-base mt-0.5">{value}</p>
            </div>
          ))}
        </div>
      </div>

      <button
        onClick={handleContinue}
        className="w-full py-4 bg-navy-700 hover:bg-navy-800 text-white font-bold rounded-2xl transition-all duration-200 shadow-md hover:shadow-lg flex items-center justify-center gap-2 text-base"
      >
        View My Export Readiness Report
        <IconArrowRight className="w-5 h-5" />
      </button>
    </div>
  )
}
