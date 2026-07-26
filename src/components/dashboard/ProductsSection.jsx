import React, { useState } from 'react'
import { useApp } from '../../context/AppContext'
import { IconPackage, IconPlus, IconArrowRight, IconZap } from '../ui/Icons'

function ReadinessBadge({ score }) {
  return (
    <div className="flex items-center gap-2">
      <div className="flex-1 h-2 bg-slate-100 rounded-full overflow-hidden w-20">
        <div
          className={`h-full rounded-full ${score >= 85 ? 'bg-emerald-500' : score >= 50 ? 'bg-saffron-500' : 'bg-slate-400'}`}
          style={{ width: `${score}%` }}
        />
      </div>
      <span className="text-xs font-bold text-slate-600 w-8">{score}%</span>
    </div>
  )
}

export default function ProductsSection() {
  const { products, setActivePage, setWizardStep, setCurrentProduct } = useApp()
  const [filter, setFilter] = useState('All')

  const statuses = ['All', 'Export Ready', 'In Progress', 'Draft']
  const filtered = filter === 'All' ? products : products.filter(p => p.status === filter)

  const continueProduct = (product) => {
    setCurrentProduct(product)
    const stepMap = {
      'Draft': 1,
      'In Progress': 3,
      'Export Ready': 6,
    }
    setWizardStep(stepMap[product.status] || 1)
    setActivePage('wizard')
  }

  return (
    <div className="space-y-6 animate-slide-up">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-extrabold text-navy-900">My Products</h2>
          <p className="text-slate-500 text-sm mt-0.5">{products.length} products registered</p>
        </div>
        <button
          onClick={() => { setWizardStep(1); setActivePage('wizard') }}
          className="btn-primary"
        >
          <IconPlus className="w-4 h-4" />
          Register Product
        </button>
      </div>

      {/* Filter tabs */}
      <div className="flex gap-2 overflow-x-auto pb-1">
        {statuses.map(s => (
          <button
            key={s}
            onClick={() => setFilter(s)}
            className={`px-4 py-2 rounded-xl text-sm font-semibold whitespace-nowrap transition-all border ${
              filter === s
                ? 'bg-navy-700 text-white border-navy-700'
                : 'bg-white text-slate-600 border-slate-200 hover:bg-slate-50'
            }`}
          >
            {s}
            <span className="ml-1.5 text-xs opacity-70">
              ({s === 'All' ? products.length : products.filter(p => p.status === s).length})
            </span>
          </button>
        ))}
      </div>

      {/* Product list */}
      <div className="space-y-3">
        {filtered.map(product => (
          <div key={product.id} className="card hover:shadow-card-hover transition-all duration-200">
            <div className="flex items-start gap-4">
              {/* Icon */}
              <div className="w-14 h-14 rounded-xl bg-gradient-to-br from-navy-100 to-indigo-100 flex items-center justify-center flex-shrink-0 text-2xl">
                {product.category === 'Textiles & Garments' ? '🧶' :
                 product.category === 'Food Processing & Spices' ? '🌿' :
                 product.category === 'Herbal & Organic' ? '🌱' :
                 product.category === 'Handicrafts' ? '🏺' :
                 product.category === 'Engineering Components' ? '⚙️' : '📦'}
              </div>

              <div className="flex-1 min-w-0">
                <div className="flex items-start justify-between gap-2 mb-1">
                  <h3 className="font-bold text-navy-900 leading-tight">{product.name}</h3>
                  <span className={`flex-shrink-0 text-xs font-semibold px-2.5 py-1 rounded-full ${
                    product.status === 'Export Ready' ? 'bg-emerald-100 text-emerald-700' :
                    product.status === 'In Progress' ? 'bg-saffron-100 text-saffron-700' :
                    'bg-slate-100 text-slate-500'
                  }`}>
                    {product.status}
                  </span>
                </div>

                <p className="text-sm text-slate-500 mb-2">
                  {product.category}{product.origin ? ` · ${product.origin}` : ''}
                  {product.hsCode ? ` · HS: ${product.hsCode}` : ''}
                </p>

                <div className="flex items-center justify-between gap-4 flex-wrap">
                  <div className="flex items-center gap-4">
                    <ReadinessBadge score={product.readiness} />
                    {product.markets?.length > 0 && (
                      <div className="flex items-center gap-1">
                        {product.markets.slice(0, 3).map(m => (
                          <span key={m} className="text-xs bg-navy-50 text-navy-700 px-2 py-0.5 rounded-md font-medium">{m}</span>
                        ))}
                      </div>
                    )}
                  </div>

                  <button
                    onClick={() => continueProduct(product)}
                    className="flex items-center gap-1 text-navy-600 hover:text-navy-800 text-sm font-semibold transition-colors"
                  >
                    {product.status === 'Export Ready' ? 'View' : 'Continue'}
                    <IconArrowRight className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            </div>
          </div>
        ))}

        {filtered.length === 0 && (
          <div className="text-center py-16 text-slate-400">
            <IconPackage className="w-12 h-12 mx-auto mb-3 opacity-30" />
            <p className="font-semibold">No products in this category</p>
          </div>
        )}
      </div>
    </div>
  )
}
