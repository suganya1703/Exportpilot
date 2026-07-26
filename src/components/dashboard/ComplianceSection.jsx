import React, { useState } from 'react'
import { useApp } from '../../context/AppContext'
import ComplianceChecklist from '../wizard/ComplianceChecklist'

export default function ComplianceSection() {
  const { products } = useApp()
  const categorisedProducts = products.filter(p => p.category)
  const [activeProduct, setActiveProduct] = useState(categorisedProducts[0]?.id || null)
  const selected = categorisedProducts.find(p => p.id === activeProduct)

  return (
    <div className="space-y-6 animate-slide-up">
      <div>
        <h2 className="text-2xl font-extrabold text-navy-900">Compliance Checklist</h2>
        <p className="text-slate-500 text-sm mt-0.5">Required certifications and documents for each of your products</p>
      </div>

      {/* Product selector */}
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

      {selected && <ComplianceChecklist category={selected.category} />}
    </div>
  )
}
