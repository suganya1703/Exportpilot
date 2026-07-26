import React, { useState } from 'react'
import { useApp } from '../../context/AppContext'
import { CATALOG_TRANSLATIONS, CERTS_BY_CATEGORY } from '../../data/mockData'
import { IconArrowRight, IconGlobe, IconCheckCircle, IconStar } from '../ui/Icons'

const LANG_KEYS = ['en', 'ar', 'fr', 'es', 'de']

// Mock translated descriptions
const MOCK_TRANSLATIONS = {
  ar: {
    desc: 'منسوج يدوياً بتقنية النول التقليدية، مصنوع من 100% قطن عضوي طبيعي مع ألوان مستخرجة من الطبيعة. كل قطعة فريدة من نوعها.',
    specs: 'المادة: 100% قطن | الوزن: 180 جم/م² | مقاس: 6 ياردة | طريقة الغسيل: يد فقط',
  },
  fr: {
    desc: 'Tissé à la main sur métier traditionnel, fabriqué en coton 100% bio avec des couleurs naturelles. Chaque pièce est unique et authentique.',
    specs: 'Matière: 100% coton | Poids: 180 g/m² | Taille: 6 yards | Entretien: Lavage à la main',
  },
  es: {
    desc: 'Tejido a mano en telar tradicional, hecho de algodón 100% orgánico con colores naturales. Cada pieza es única y auténtica de la India.',
    specs: 'Material: 100% algodón | Peso: 180 g/m² | Talla: 6 yards | Lavado: Solo a mano',
  },
  de: {
    desc: 'Handgewebt auf traditionellem Webstuhl aus 100% Bio-Baumwolle mit Naturfarben. Jedes Stück ist einzigartig und authentisch handgefertigt.',
    specs: 'Material: 100% Baumwolle | Gewicht: 180 g/m² | Größe: 6 Yards | Pflege: Handwäsche',
  },
  en: {
    desc: null, // Use original
    specs: 'Material: 100% Organic Cotton | Weight: 180 g/m² | Size: 6 yards | Care: Hand wash only',
  },
}

function CatalogCard({ product, lang, t }) {
  const isRtl = lang === 'ar'
  const translation = MOCK_TRANSLATIONS[lang] || MOCK_TRANSLATIONS['en']
  const certs = CERTS_BY_CATEGORY[product?.category] || ['MSME Registered']

  return (
    <div
      className="bg-white border border-slate-200 rounded-2xl overflow-hidden shadow-card"
      dir={isRtl ? 'rtl' : 'ltr'}
    >
      {/* Product image / placeholder */}
      <div className="relative bg-gradient-to-br from-navy-100 to-indigo-100 h-52 flex items-center justify-center">
        {product?.image ? (
          <img
            src={product.image}
            alt={product.name}
            className="w-full h-full object-cover"
          />
        ) : (
          <div className="text-center">
            <div className="text-6xl mb-2">
              {product?.category === 'Textiles & Garments' ? '🧶' :
               product?.category === 'Food Processing & Spices' ? '🌿' :
               product?.category === 'Herbal & Organic' ? '🌱' :
               product?.category === 'Handicrafts' ? '🏺' :
               product?.category === 'Engineering Components' ? '⚙️' : '📦'}
            </div>
            <p className="text-navy-400 text-xs font-medium">Product Image</p>
          </div>
        )}
        {/* Badges */}
        <div className="absolute top-3 left-3 flex flex-wrap gap-1.5">
          <span className="px-2 py-1 bg-white/90 backdrop-blur rounded-lg text-xs font-semibold text-navy-700 shadow-sm">
            🇮🇳 Made in India
          </span>
          {product?.origin && (
            <span className="px-2 py-1 bg-saffron-500/90 backdrop-blur rounded-lg text-xs font-semibold text-white shadow-sm">
              {product.origin}
            </span>
          )}
        </div>
        <div className="absolute top-3 right-3">
          <div className="flex gap-0.5">
            {[1,2,3,4,5].map(s => <IconStar key={s} className="w-3 h-3 text-saffron-400" />)}
          </div>
        </div>
      </div>

      <div className="p-5 space-y-4">
        {/* Title */}
        <div>
          <p className="text-xs font-semibold text-slate-400 uppercase tracking-wider mb-1">
            {t.productLabel}
          </p>
          <h3 className="text-xl font-extrabold text-navy-900 leading-tight">{product?.name}</h3>
          <p className="text-saffron-600 text-sm font-semibold mt-1">{t.tagline}</p>
        </div>

        {/* Description */}
        <div>
          <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider mb-1">
            {t.descriptionLabel}
          </p>
          <p className="text-sm text-slate-600 leading-relaxed">
            {translation.desc || product?.description}
          </p>
        </div>

        {/* Specs grid */}
        <div className="grid grid-cols-2 gap-3">
          {[
            { label: t.originLabel, value: `${product?.origin || '—'}, India` },
            { label: t.categoryLabel, value: product?.category || '—' },
            { label: t.quantityLabel, value: product?.quantity || '—' },
            { label: t.priceLabel, value: product?.price || '—' },
          ].map(({ label, value }) => (
            <div key={label} className="bg-slate-50 rounded-xl p-2.5">
              <p className="text-xs text-slate-400 mb-0.5">{label}</p>
              <p className="text-sm font-semibold text-slate-800">{value}</p>
            </div>
          ))}
        </div>

        {/* Specs */}
        {translation.specs && (
          <div>
            <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider mb-1">
              {t.specsLabel}
            </p>
            <p className="text-xs text-slate-600 bg-blue-50 border border-blue-100 rounded-xl p-3 leading-relaxed">
              {translation.specs}
            </p>
          </div>
        )}

        {/* Certifications */}
        <div>
          <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider mb-2">
            {t.certLabel}
          </p>
          <div className="flex flex-wrap gap-1.5">
            {certs.map(cert => (
              <span key={cert} className="flex items-center gap-1 px-2 py-1 bg-emerald-50 border border-emerald-200 rounded-lg text-xs font-medium text-emerald-700">
                <IconCheckCircle className="w-3 h-3" />
                {cert}
              </span>
            ))}
          </div>
        </div>

        {/* HS Code */}
        {product?.hsCode && (
          <div className="flex items-center gap-2 bg-navy-50 rounded-xl p-3">
            <span className="text-xs text-navy-500 font-medium">HS Code:</span>
            <span className="font-mono font-bold text-navy-800 text-sm">{product.hsCode}</span>
          </div>
        )}

        {/* CTA */}
        <button className="w-full py-3 bg-navy-700 hover:bg-navy-800 text-white font-bold rounded-xl flex items-center justify-center gap-2 text-sm transition-all duration-200">
          {t.ctaLabel}
        </button>
      </div>
    </div>
  )
}

export default function Step4Catalog() {
  const { currentProduct, updateProduct, setWizardStep } = useApp()
  const [activeLang, setActiveLang] = useState('en')

  const t = CATALOG_TRANSLATIONS[activeLang]

  const handleContinue = () => {
    updateProduct(currentProduct.id, {
      readiness: Math.max(currentProduct.readiness || 0, 72),
    })
    setWizardStep(5)
  }

  return (
    <div className="space-y-6 animate-slide-up">
      <div className="flex items-start justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-navy-900 mb-1">Multilingual Catalog Builder</h1>
          <p className="text-slate-500">Your buyer-facing catalog is ready in 5 languages. Click a language to preview.</p>
        </div>
        <div className="flex-shrink-0 flex items-center gap-1.5 px-3 py-1.5 bg-emerald-50 border border-emerald-200 rounded-xl text-emerald-700 text-xs font-semibold">
          <IconGlobe className="w-4 h-4" />
          5 Languages
        </div>
      </div>

      {/* Language switcher */}
      <div className="flex gap-2 overflow-x-auto pb-1">
        {LANG_KEYS.map(lang => {
          const lt = CATALOG_TRANSLATIONS[lang]
          return (
            <button
              key={lang}
              onClick={() => setActiveLang(lang)}
              className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-semibold whitespace-nowrap transition-all duration-200 border ${
                activeLang === lang
                  ? 'bg-navy-700 text-white border-navy-700 shadow-sm'
                  : 'bg-white text-slate-600 border-slate-200 hover:bg-slate-50'
              }`}
            >
              <span>{lt.flag}</span>
              {lt.label}
            </button>
          )
        })}
      </div>

      {/* Language note for non-English */}
      {activeLang !== 'en' && (
        <div className="bg-blue-50 border border-blue-100 rounded-xl px-4 py-3 text-sm text-blue-700">
          <span className="font-semibold">Preview mode:</span> Translation shown below is AI-generated. Review with a native speaker before sharing with buyers.
        </div>
      )}

      {/* Catalog preview */}
      <div className="animate-fade-in max-w-md mx-auto">
        <CatalogCard product={currentProduct} lang={activeLang} t={t} />
      </div>

      {/* Share options */}
      <div className="card bg-slate-50 flex flex-col sm:flex-row items-start sm:items-center gap-4">
        <div className="flex-1">
          <p className="font-semibold text-slate-700 text-sm">Share Catalog with Buyers</p>
          <p className="text-xs text-slate-400 mt-0.5">Generate a shareable link or download as PDF for WhatsApp / email</p>
        </div>
        <div className="flex gap-2 flex-shrink-0">
          <button className="px-4 py-2 bg-white border border-slate-200 text-slate-600 text-sm font-semibold rounded-xl hover:bg-slate-50 transition-colors">
            📎 Copy Link
          </button>
          <button className="px-4 py-2 bg-navy-700 text-white text-sm font-semibold rounded-xl hover:bg-navy-800 transition-colors">
            📄 Download PDF
          </button>
        </div>
      </div>

      <button
        onClick={handleContinue}
        className="w-full py-4 bg-navy-700 hover:bg-navy-800 text-white font-bold rounded-2xl transition-all duration-200 shadow-md hover:shadow-lg flex items-center justify-center gap-2 text-base"
      >
        Continue to Market Recommendations
        <IconArrowRight className="w-5 h-5" />
      </button>
    </div>
  )
}
