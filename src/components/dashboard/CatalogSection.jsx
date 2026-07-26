import React, { useState } from 'react'
import { useApp } from '../../context/AppContext'
import { CATALOG_TRANSLATIONS } from '../../data/mockData'
import { IconGlobe } from '../ui/Icons'

const LANG_KEYS = ['en', 'ar', 'fr', 'es', 'de']

export default function CatalogSection() {
  const { products } = useApp()
  const [selectedProduct, setSelectedProduct] = useState(products[0]?.id || null)
  const [activeLang, setActiveLang] = useState('en')

  const product = products.find(p => p.id === selectedProduct)
  const readyProducts = products.filter(p => p.status !== 'Draft')

  if (readyProducts.length === 0) {
    return (
      <div className="text-center py-24 text-slate-400">
        <IconGlobe className="w-12 h-12 mx-auto mb-3 opacity-30" />
        <p className="font-semibold">No catalogs yet</p>
        <p className="text-sm mt-1">Complete at least Step 4 of the wizard to generate a catalog.</p>
      </div>
    )
  }

  const t = CATALOG_TRANSLATIONS[activeLang]
  const isRtl = activeLang === 'ar'

  return (
    <div className="space-y-6 animate-slide-up">
      <div>
        <h2 className="text-2xl font-extrabold text-navy-900">Catalog Builder</h2>
        <p className="text-slate-500 text-sm mt-0.5">Your buyer-facing multilingual catalogs</p>
      </div>

      {/* Product selector */}
      <div className="flex gap-2 overflow-x-auto pb-1">
        {readyProducts.map(p => (
          <button
            key={p.id}
            onClick={() => setSelectedProduct(p.id)}
            className={`px-4 py-2.5 rounded-xl text-sm font-semibold whitespace-nowrap transition-all border ${
              selectedProduct === p.id
                ? 'bg-navy-700 text-white border-navy-700'
                : 'bg-white text-slate-600 border-slate-200 hover:bg-slate-50'
            }`}
          >
            {p.name}
          </button>
        ))}
      </div>

      {/* Language switcher */}
      <div className="flex gap-2 overflow-x-auto">
        {LANG_KEYS.map(lang => {
          const lt = CATALOG_TRANSLATIONS[lang]
          return (
            <button
              key={lang}
              onClick={() => setActiveLang(lang)}
              className={`flex items-center gap-2 px-3 py-2 rounded-xl text-sm font-medium whitespace-nowrap transition-all border ${
                activeLang === lang
                  ? 'bg-saffron-500 text-white border-saffron-500'
                  : 'bg-white text-slate-600 border-slate-200 hover:bg-slate-50'
              }`}
            >
              {lt.flag} {lt.label}
            </button>
          )
        })}
      </div>

      {/* Catalog preview */}
      {product && (
        <div
          className="card border-2 border-slate-100 max-w-lg"
          dir={isRtl ? 'rtl' : 'ltr'}
        >
          <div className="h-40 bg-gradient-to-br from-navy-100 to-indigo-100 rounded-xl flex items-center justify-center mb-4 text-5xl">
            {product.category === 'Textiles & Garments' ? '🧶' :
             product.category === 'Food Processing & Spices' ? '🌿' :
             product.category === 'Handicrafts' ? '🏺' : '📦'}
          </div>

          <h3 className="text-xl font-extrabold text-navy-900 mb-1">{product.name}</h3>
          <p className="text-saffron-600 text-sm font-semibold mb-3">{t.tagline}</p>
          <p className="text-sm text-slate-600 mb-4 leading-relaxed">{product.description}</p>

          <div className="grid grid-cols-2 gap-2 mb-4">
            <div className="bg-slate-50 rounded-xl p-2.5">
              <p className="text-xs text-slate-400">{t.originLabel}</p>
              <p className="text-sm font-semibold text-slate-800">{product.origin || 'India'}</p>
            </div>
            <div className="bg-slate-50 rounded-xl p-2.5">
              <p className="text-xs text-slate-400">{t.priceLabel}</p>
              <p className="text-sm font-semibold text-slate-800">{product.price}</p>
            </div>
            <div className="bg-slate-50 rounded-xl p-2.5">
              <p className="text-xs text-slate-400">{t.quantityLabel}</p>
              <p className="text-sm font-semibold text-slate-800">{product.quantity}</p>
            </div>
            <div className="bg-slate-50 rounded-xl p-2.5">
              <p className="text-xs text-slate-400">{t.categoryLabel}</p>
              <p className="text-sm font-semibold text-slate-800 truncate">{product.category}</p>
            </div>
          </div>

          <button className="w-full py-3 bg-navy-700 text-white font-bold text-sm rounded-xl">
            {t.ctaLabel}
          </button>
        </div>
      )}
    </div>
  )
}
