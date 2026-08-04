/**
 * HSCodeSuggestion.jsx
 *
 * Standalone AI-powered HS Code suggestion panel.
 * Uses Google Gemini 1.5 Flash when VITE_GEMINI_API_KEY is set;
 * falls back gracefully to the existing mock data otherwise.
 */
import React, { useState } from 'react'
import { suggestHSCode, hasApiKey } from '../../services/gemini'
import { HS_CODE_DATA, CATEGORIES } from '../../data/mockData'
import { IconZap, IconInfo, IconEdit, IconCheck } from '../ui/Icons'

// ── Sub-components ────────────────────────────────────────────

function Spinner() {
  return (
    <div className="flex flex-col items-center justify-center py-16 gap-5">
      <div className="relative w-20 h-20">
        <div className="absolute inset-0 rounded-full border-4 border-slate-200" />
        <div className="absolute inset-0 rounded-full border-4 border-t-saffron-500 border-r-transparent border-b-transparent border-l-transparent animate-spin" />
        <div className="absolute inset-2 rounded-full border-4 border-t-navy-600 border-r-transparent border-b-transparent border-l-transparent animate-spin" style={{ animationDirection: 'reverse', animationDuration: '1.4s' }} />
        <div className="absolute inset-0 flex items-center justify-center">
          <IconZap className="w-7 h-7 text-saffron-500" />
        </div>
      </div>
      <div className="text-center space-y-1">
        <p className="font-bold text-navy-900">AI Analyzing Your Product…</p>
        <p className="text-sm text-slate-400">Gemini is matching against 8,000+ HS codes</p>
      </div>
    </div>
  )
}

function ConfidenceRing({ pct }) {
  const r = 28
  const circ = 2 * Math.PI * r
  const color = pct >= 85 ? '#10b981' : pct >= 65 ? '#f59e0b' : '#ef4444'
  return (
    <div className="relative w-20 h-20 flex-shrink-0">
      <svg viewBox="0 0 64 64" className="w-20 h-20 -rotate-90">
        <circle cx="32" cy="32" r={r} fill="none" stroke="#e2e8f0" strokeWidth="5" />
        <circle
          cx="32" cy="32" r={r} fill="none" stroke={color} strokeWidth="5"
          strokeLinecap="round"
          strokeDasharray={circ}
          strokeDashoffset={circ * (1 - pct / 100)}
          style={{ transition: 'stroke-dashoffset 1s ease-out' }}
        />
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center">
        <span className="text-lg font-extrabold text-slate-800">{pct}%</span>
        <span className="text-xs text-slate-400 -mt-0.5">match</span>
      </div>
    </div>
  )
}

function ErrorBanner({ message, onDismiss }) {
  const isNoKey = message === 'NO_API_KEY'
  return (
    <div className="rounded-xl border border-rose-200 bg-rose-50 p-4 flex gap-3">
      <span className="text-rose-500 text-lg flex-shrink-0">⚠️</span>
      <div className="flex-1 min-w-0">
        {isNoKey ? (
          <>
            <p className="font-bold text-rose-700 text-sm">Gemini API key not configured</p>
            <p className="text-xs text-rose-600 mt-1 leading-relaxed">
              Add your key to <code className="bg-rose-100 px-1 rounded">.env</code> as{' '}
              <code className="bg-rose-100 px-1 rounded">VITE_GEMINI_API_KEY=your_key</code>, then restart the dev server.{' '}
              <a href="https://aistudio.google.com/app/apikey" target="_blank" rel="noreferrer"
                className="underline font-semibold hover:text-rose-800">
                Get a free key →
              </a>
            </p>
          </>
        ) : (
          <>
            <p className="font-bold text-rose-700 text-sm">Something went wrong</p>
            <p className="text-xs text-rose-600 mt-1 leading-relaxed">{message}</p>
            <p className="text-xs text-rose-500 mt-1">Check your API key is valid and you have quota remaining.</p>
          </>
        )}
      </div>
      <button onClick={onDismiss} className="text-rose-400 hover:text-rose-600 text-lg leading-none flex-shrink-0">×</button>
    </div>
  )
}

function ResultCard({ result, onAccept, accepted }) {
  return (
    <div className="space-y-5 animate-slide-up">
      {/* Primary HS Code */}
      <div className={`card border-2 transition-all duration-300 ${accepted ? 'border-emerald-400 bg-emerald-50' : 'border-navy-200'}`}>
        <div className="flex items-start gap-5 mb-4">
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2 mb-1">
              <span className="text-xs font-semibold text-slate-400 uppercase tracking-wide">Suggested HS Code</span>
              <span className="px-2 py-0.5 bg-emerald-100 text-emerald-700 text-xs font-bold rounded-full">Primary Match</span>
              <span className="px-2 py-0.5 bg-navy-100 text-navy-700 text-xs font-bold rounded-full flex items-center gap-1">
                <IconZap className="w-3 h-3 text-saffron-500" /> Gemini AI
              </span>
            </div>
            <p className="text-5xl font-extrabold text-navy-800 font-mono tracking-widest leading-none mb-2">
              {result.hsCode}
            </p>
          </div>
          <ConfidenceRing pct={result.confidence} />
        </div>

        {/* Explanation */}
        <div className="bg-blue-50 border border-blue-100 rounded-xl p-4 mb-5">
          <div className="flex gap-2">
            <IconInfo className="w-4 h-4 text-blue-500 flex-shrink-0 mt-0.5" />
            <p className="text-sm text-blue-800 leading-relaxed">{result.explanation}</p>
          </div>
        </div>

        {/* Accept button */}
        <button
          onClick={onAccept}
          disabled={accepted}
          className={`w-full py-3.5 font-bold rounded-xl flex items-center justify-center gap-2 transition-all duration-300 text-sm ${
            accepted
              ? 'bg-emerald-500 text-white cursor-default'
              : 'bg-navy-700 hover:bg-navy-800 text-white active:scale-[0.98]'
          }`}
        >
          <IconCheck className="w-4 h-4" />
          {accepted ? 'HS Code Accepted ✓' : 'Accept This HS Code'}
        </button>
      </div>

      {/* Alternate codes */}
      {result.alternates?.length > 0 && (
        <div>
          <p className="text-sm font-semibold text-slate-600 mb-2">
            Alternate Classifications <span className="text-slate-400 font-normal">(lower confidence)</span>
          </p>
          <div className="space-y-2">
            {result.alternates.map(alt => (
              <div key={alt.code} className="card flex items-center gap-4 py-3 px-4">
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 mb-0.5">
                    <span className="font-mono font-bold text-slate-700">{alt.code}</span>
                    <span className="text-xs bg-slate-100 text-slate-500 px-2 py-0.5 rounded-full">{alt.confidence}% match</span>
                  </div>
                  <p className="text-xs text-slate-500">{alt.description}</p>
                </div>
                <div className="w-16 flex-shrink-0">
                  <div className="h-2 bg-slate-100 rounded-full overflow-hidden">
                    <div className="h-full bg-slate-300 rounded-full" style={{ width: `${alt.confidence}%` }} />
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Market suggestions */}
      {result.markets?.length > 0 && (
        <div>
          <p className="text-sm font-semibold text-slate-600 mb-2">🌍 Suggested Export Markets</p>
          <div className="grid sm:grid-cols-3 gap-3">
            {result.markets.map((m, i) => (
              <div key={m.country} className="card py-3 px-4 border border-slate-100">
                <div className="flex items-center gap-2 mb-1">
                  <span className="text-2xl">{m.flag}</span>
                  <span className="font-bold text-navy-800 text-sm">{m.country}</span>
                  {i === 0 && <span className="text-xs bg-saffron-100 text-saffron-700 font-bold px-1.5 py-0.5 rounded-full">Top</span>}
                </div>
                <p className="text-xs text-slate-500 leading-relaxed">{m.rationale}</p>
              </div>
            ))}
          </div>
        </div>
      )}

      <p className="text-xs text-slate-400 text-center leading-relaxed">
        AI-generated suggestions are for guidance only. Always verify HS codes with your customs broker or DGFT before filing export documents.
      </p>
    </div>
  )
}

// ── Fallback mock result ──────────────────────────────────────

function getMockResult(category) {
  const d = HS_CODE_DATA[category] || HS_CODE_DATA['Other']
  return {
    hsCode:      d.primary.code,
    confidence:  d.primary.confidence,
    explanation: d.explanation,
    alternates:  d.alternates,
    markets:     [],  // markets are shown via Step 5 in mock mode
  }
}

// ── Main component ────────────────────────────────────────────

export default function HSCodeSuggestion({ prefill, onAccepted }) {
  const apiKeyAvailable = hasApiKey()

  const [form, setForm] = useState({
    name:        prefill?.name        || '',
    description: prefill?.description || '',
    category:    prefill?.category    || '',
    origin:      prefill?.origin      || '',
  })
  const [loading,  setLoading]  = useState(false)
  const [result,   setResult]   = useState(null)
  const [error,    setError]    = useState(null)
  const [accepted, setAccepted] = useState(false)

  const set = (k, v) => setForm(f => ({ ...f, [k]: v }))
  const canSubmit = form.name.trim() && form.description.trim() && !loading

  const handleSubmit = async () => {
    if (!canSubmit) return
    setLoading(true)
    setResult(null)
    setError(null)
    setAccepted(false)

    try {
      let res
      if (apiKeyAvailable) {
        res = await suggestHSCode(form)
      } else {
        // Graceful mock fallback — simulate delay so UX matches real API
        await new Promise(r => setTimeout(r, 2200))
        res = getMockResult(form.category || 'Other')
      }
      setResult(res)
    } catch (err) {
      const msg = err.message?.includes('NO_API_KEY') ? 'NO_API_KEY'
        : err.message?.includes('API_KEY_INVALID')    ? 'Invalid API key. Check your VITE_GEMINI_API_KEY in .env.'
        : err.message?.includes('quota')              ? 'Quota exceeded. Wait a moment or check your Gemini plan.'
        : err.message?.includes('PARSE_ERROR')        ? 'AI returned an unexpected format. Try again.'
        : `Unexpected error: ${err.message}`
      setError(msg)
    } finally {
      setLoading(false)
    }
  }

  const handleAccept = () => {
    setAccepted(true)
    onAccepted?.({ ...form, hsCode: result.hsCode })
  }

  return (
    <div className="space-y-6">
      {/* Header with live/mock badge */}
      <div className="flex items-start gap-3 justify-between">
        <div>
          <h2 className="text-2xl font-extrabold text-navy-900">AI HS Code Suggestion</h2>
          <p className="text-slate-500 text-sm mt-0.5">
            Describe your product and the AI will identify the correct Harmonized System code.
          </p>
        </div>
        <div className={`flex-shrink-0 flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold border ${
          apiKeyAvailable
            ? 'bg-emerald-50 border-emerald-200 text-emerald-700'
            : 'bg-amber-50 border-amber-200 text-amber-700'
        }`}>
          <span className={`w-2 h-2 rounded-full ${apiKeyAvailable ? 'bg-emerald-500 animate-pulse' : 'bg-amber-400'}`} />
          {apiKeyAvailable ? 'Gemini AI — Live' : 'Demo Mode'}
        </div>
      </div>

      {/* API key notice (only shown in demo mode) */}
      {!apiKeyAvailable && (
        <div className="bg-amber-50 border border-amber-200 rounded-xl px-4 py-3 flex items-start gap-2">
          <span className="text-amber-500 flex-shrink-0">🔑</span>
          <div className="text-xs text-amber-700 leading-relaxed">
            <span className="font-bold">Demo mode</span> — add your Gemini API key to <code className="bg-amber-100 px-1 rounded">.env</code> to get real AI responses.{' '}
            <a href="https://aistudio.google.com/app/apikey" target="_blank" rel="noreferrer"
               className="underline font-semibold hover:text-amber-900">
              Get a free key at Google AI Studio →
            </a>
          </div>
        </div>
      )}

      {/* Input form */}
      <div className="card space-y-4">
        <div className="grid sm:grid-cols-2 gap-4">
          <div className="sm:col-span-2">
            <label className="form-label">Product Name <span className="text-saffron-500">*</span></label>
            <input
              className="form-input"
              placeholder="e.g. Handwoven Cotton Sarees"
              value={form.name}
              onChange={e => set('name', e.target.value)}
            />
          </div>

          <div>
            <label className="form-label">Category <span className="text-slate-400 font-normal text-xs">(helps AI)</span></label>
            <select className="form-input" value={form.category} onChange={e => set('category', e.target.value)}>
              <option value="">Select (optional)…</option>
              {CATEGORIES.map(c => <option key={c}>{c}</option>)}
            </select>
          </div>

          <div>
            <label className="form-label">Origin / State <span className="text-slate-400 font-normal text-xs">(optional)</span></label>
            <input
              className="form-input"
              placeholder="e.g. Tamil Nadu"
              value={form.origin}
              onChange={e => set('origin', e.target.value)}
            />
          </div>

          <div className="sm:col-span-2">
            <label className="form-label flex items-center gap-1.5">
              Product Description <span className="text-saffron-500">*</span>
              <span className="relative group cursor-help">
                <IconInfo className="w-3.5 h-3.5 text-slate-400" />
                <span className="absolute left-5 -top-1 w-56 p-2 bg-navy-800 text-white text-xs rounded-lg opacity-0 group-hover:opacity-100 transition-opacity z-10 pointer-events-none">
                  More detail = more accurate HS code. Include material, process, certifications.
                </span>
              </span>
            </label>
            <textarea
              className="form-input resize-none"
              rows={4}
              placeholder="Describe the product in detail — raw materials, manufacturing process, intended use, certifications, special features…"
              value={form.description}
              onChange={e => set('description', e.target.value)}
            />
          </div>
        </div>

        {/* Quick-fill chips */}
        <div>
          <p className="text-xs text-slate-400 mb-2 font-medium">Quick fill with a sample:</p>
          <div className="flex flex-wrap gap-2">
            {[
              { name: 'Organic Turmeric Powder', category: 'Food Processing & Spices', origin: 'Kerala', description: 'Sun-dried organic turmeric powder with curcumin content ≥5%, cold-ground, FSSAI licensed, APEDA registered, packed in food-grade HDPE bags. Used as a spice and functional food ingredient.' },
              { name: 'Handwoven Cotton Sarees', category: 'Textiles & Garments', origin: 'Tamil Nadu', description: 'Traditional handloom cotton sarees woven on a pit loom using 100% organic cotton yarn. Natural dyes. 6-yard length. Certified by Handloom Mark India. Weighs ~180 g/m².' },
              { name: 'Brass Dhokra Figurines', category: 'Handicrafts', origin: 'Chhattisgarh', description: 'Handcrafted decorative brass figurines made using the ancient Dhokra lost-wax casting technique. Each piece is unique, signed by the artisan. GI Tag certified. Used as home décor and gifting items.' },
            ].map(q => (
              <button
                key={q.name}
                onClick={() => setForm(q)}
                className="px-3 py-1.5 text-xs font-medium bg-navy-50 border border-navy-200 text-navy-700 rounded-xl hover:bg-navy-100 transition-colors"
              >
                {q.name}
              </button>
            ))}
          </div>
        </div>

        <button
          onClick={handleSubmit}
          disabled={!canSubmit}
          className="w-full py-4 bg-navy-700 hover:bg-navy-800 disabled:opacity-50 disabled:cursor-not-allowed text-white font-bold rounded-2xl transition-all flex items-center justify-center gap-2 text-sm active:scale-[0.99]"
        >
          <IconZap className="w-5 h-5 text-saffron-300" />
          {apiKeyAvailable ? 'Analyze with Gemini AI' : 'Analyze with AI (Demo)'}
        </button>
      </div>

      {/* Loading */}
      {loading && <div className="card"><Spinner /></div>}

      {/* Error */}
      {error && !loading && (
        <ErrorBanner message={error} onDismiss={() => setError(null)} />
      )}

      {/* Result */}
      {result && !loading && !error && (
        <ResultCard result={result} onAccept={handleAccept} accepted={accepted} />
      )}
    </div>
  )
}
