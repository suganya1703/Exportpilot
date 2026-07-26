import React, { useState } from 'react'
import { useApp } from '../../context/AppContext'
import BuyerMatchmaking from '../wizard/BuyerMatchmaking'

export default function BuyersSection() {
  const { products } = useApp()
  const categorisedProducts = products.filter(p => p.category && p.status !== 'Draft')
  const [activeProduct, setActiveProduct] = useState(categorisedProducts[0]?.id || null)
  const selected = categorisedProducts.find(p => p.id === activeProduct)

  return (
    <div className="space-y-6 animate-slide-up">
      <div>
        <h2 className="text-2xl font-extrabold text-navy-900">Buyer Matches</h2>
        <p className="text-slate-500 text-sm mt-0.5">Verified international buyers matched to your product categories</p>
      </div>

      {categorisedProducts.length > 1 && (
        <div className="flex gap-2 overflow-x-auto pb-1">
          {categorisedProducts.map(p => (
            <button
              key={p.id}
              onClick={() => setActiveProduct(p.id)}
              className={`flex-shrink-0 px-4 py-2 rounded-xl text-sm font-semibold transition-all border whitespace-nowrap ${
                activeProduct === p.id
                  ? 'bg-navy-700 text-white border-navy-700'
                  : 'bg-white text-slate-600 border-slate-200 hover:bg-slate-50'
              }`}
            >
              {p.name}
            </button>
          ))}
        </div>
      )}

      {selected
        ? <BuyerMatchmaking category={selected.category} />
        : (
          <div className="text-center py-16 text-slate-400">
            <p className="font-semibold">No export-ready products yet</p>
            <p className="text-sm mt-1">Complete the wizard for at least one product to see buyer matches.</p>
          </div>
        )
      }
    </div>
  )
}
