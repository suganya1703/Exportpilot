/**
 * Step2HSCode.jsx
 *
 * Wizard Step 2 — HS Code Suggestion.
 *
 * Behaviour:
 *  • VITE_GEMINI_API_KEY set  → calls Gemini 1.5 Flash for a real classification
 *  • Key not set             → falls back to the existing mock data (same UX)
 *
 * The user can also override the suggested code manually before accepting.
 */
import React, { useState, useEffect } from 'react'
import { useApp } from '../../context/AppContext'
import { HS_CODE_DATA } from '../../data/mockData'
import { suggestHSCode, hasApiKey } from '../../services/gemini'
import { IconCheck, IconArrowRight, IconInfo, IconEdit, IconZap } from '../ui/Icons'

// ── Loading animation ─────────────────────────────────────────
const LOADING_MSGS = [
  'Analyzing product description…',
  'Matching against 8,000+ HS codes…',
  'Cross-referencing DGFT trade schedule…',
  'Calculating confidence scores…',
  'Almost done…',
]

function AILoader({ isLive }) {
  const [msgIdx, setMsgIdx] = useState(0)

  useEffect(() => {
    const id = setInterval(() => setMsgIdx(i => Math.min(i + 1, LOADING_MSGS.length - 1)), 900)
    return () => clearInterval(id)
  }, [])

  return (
    <div className="flex flex-col items-center justify-center py-20 gap-6">
      <div className="relative w-24 h-24">
        <div className="absolute inset-0 rounded-full border-4 border-navy-200" />
        <div className="absolute inset-0 rounded-full border-4 border-t-saffron-500 border-r-transparent border-b-transparent border-l-transparent animate-spin" />
        <div
          className="absolute inset-2 rounded-full border-4 border-t-navy-600 border-r-transparent border-b-transparent border-l-transparent animate-spin"
          style={{ animationDirection: 'reverse', animationDuration: '1.5s' }}
        />
        <div className="absolute inset-0 flex items-center justify-center">
          <IconZap className="w-8 h-8 text-saffron-500" />
        </div>
      </div>

      <div className="text-center space-y-1.5">
        <div className="flex items-center justify-center gap-2">
          <h3 className="text-lg font-bold text-navy-900">
            {isLive ? 'Gemini AI Analyzing Your Product' : 'AI Analyzing Your Product'}
          </h3>
          {isLive && (
            <span className="text-xs font-bold bg-emerald-100 text-emerald-700 border border-emerald-200 px-2 py-0.5 rounded-full animate-pulse">
              Live
            </span>
          )}
        </div>
        <p className="text-sm text-slate-500 transition-all">{LOADING_MSGS[msgIdx]}</p>
      </div>

      <div className="flex gap-1.5">
        {LOADING_MSGS.map((_, i) => (
          <div
            key={i}
            className={`h-1.5 rounded-full transition-all duration-500 ${
              i <= msgIdx ? 'bg-navy-600 w-6' : 'bg-slate-200 w-3'
            }`}
          />
        ))}
      </div>
    </div>
  )
}

// ── Confidence ring ───────────────────────────────────────────
function ConfidenceRing({ pct }) {
  const color = pct >= 85 ? '#10b981' : pct >= 65 ? '#f59e0b' : '#ef4444'
  return (
    <div className="flex-shrink-0 text-center">
      <div className="relative w-20 h-20">
        <svg viewBox="0 0 36 36" className="w-20 h-20 -rotate-90">
          <circle cx="18" cy="18" r="15.9" fill="none" stroke="#e2e8f0" strokeWidth="3" />
          <circle
            cx="18" cy="18" r="15.9" fill="none" stroke={color} strokeWidth="3"
            strokeLinecap="round"
            strokeDasharray={`${pct} ${100 - pct}`}
            style={{ transition: 'stroke-dasharray 1s ease-out' }}
          />
        </svg>
        <div className="absolute inset-0 flex flex-col items-center justify-center">
          <span className="text-lg font-extrabold" style={{ color }}>{pct}%</span>
        </div>
      </div>
      <p className="text-xs text-slate-500 font-medium mt-0.5">Confidence</p>
    </div>
  )
}

// ── Error banner ──────────────────────────────────────────────
function ErrorBanner({ message, onRetry }) {
  return (
    <div className="bg-rose-50 border border-rose-200 rounded-xl p-4 flex items-start gap-3">
      <span className="text-rose-500 text-xl flex-shrink-0">⚠️</span>
      <div className="flex-1">
        <p className="font-bold text-rose-700 text-sm mb-1">AI analysis failed</p>
        <p className="text-xs text-rose-600 leading-relaxed">{message}</p>
        {message === 'NO_API_KEY' && (
          <p className="text-xs text-rose-500 mt-1">
            Add <code className="bg-rose-100 px-1 rounded">VITE_GEMINI_API_KEY</code> to your{' '}
            <code className="bg-rose-100 px-1 rounded">.env</code> file and restart the dev server.{' '}
            <a href="https://aistudio.google.com/app/apikey" target="_blank" rel="noreferrer"
               className="underline font-semibold">Get a free key →</a>
          </p>
        )}
        <p className="text-xs text-slate-400 mt-2">
          Falling back to demo data so you can continue the wizard.
        </p>
      </div>
      <button onClick={onRetry} className="text-xs text-navy-600 hover:text-navy-800 font-semibold underline flex-shrink-0">
        Retry
      </button>
    </div>
  )
}

// ── Main step ─────────────────────────────────────────────────
export default function Step2HSCode() {
  const { currentProduct, updateProduct, setWizardStep } = useApp()
  const isLive = hasApiKey()

  // result shape: { hsCode, confidence, explanation, alternates[], markets[] }
  const [result,    setResult]    = useState(null)
  const [loading,   setLoading]   = useState(true)
  const [error,     setError]     = useState(null)
  const [accepted,  setAccepted]  = useState(false)
  const [overriding,setOverriding]= useState(false)
  const [manualCode,setManualCode]= useState('')

  const category = currentProduct?.category || 'Other'

  // ── Fetch (real or mock) ──────────────────────────────────
  const fetchSuggestion = async () => {
    setLoading(true)
    setError(null)
    setResult(null)
    setAccepted(false)

    try {
      let res
      if (isLive) {
        res = await suggestHSCode({
          name:        currentProduct?.name        || '',
          description: currentProduct?.description || '',
          category:    currentProduct?.category    || '',
          origin:      currentProduct?.origin      || '',
        })
      } else {
        // Mock path — keep the familiar 2.8 s delay
        await new Promise(r => setTimeout(r, 2800))
        const mock = HS_CODE_DATA[category] || HS_CODE_DATA['Other']
        res = {
          hsCode:      mock.primary.code,
          confidence:  mock.primary.confidence,
          explanation: mock.explanation,
          alternates:  mock.alternates,
          markets:     [],
        }
      }
      setResult(res)
    } catch (err) {
      const msg = err.message?.includes('NO_API_KEY')
        ? 'NO_API_KEY'
        : err.message?.includes('quota')
        ? 'Quota exceeded — wait a moment or check your Gemini usage limits.'
        : err.message?.includes('API_KEY_INVALID') || err.message?.includes('400')
        ? 'Invalid API key. Double-check VITE_GEMINI_API_KEY in your .env file.'
        : `Unexpected error: ${err.message}`
      setError(msg)

      // Auto-fall back to mock so the wizard isn't blocked
      const mock = HS_CODE_DATA[category] || HS_CODE_DATA['Other']
      setResult({
        hsCode:      mock.primary.code,
        confidence:  mock.primary.confidence,
        explanation: mock.explanation,
        alternates:  mock.alternates,
        markets:     [],
      })
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => { fetchSuggestion() }, []) // eslint-disable-line react-hooks/exhaustive-deps

  // ── Accept ────────────────────────────────────────────────
  const handleAccept = () => {
    setAccepted(true)
    const code = overriding && manualCode.trim() ? manualCode.trim() : result.hsCode
    updateProduct(currentProduct.id, {
      hsCode:    code,
      status:    'In Progress',
      readiness: Math.max(currentProduct.readiness || 0, 30),
    })
    setTimeout(() => setWizardStep(3), 600)
  }

  // ── Render ────────────────────────────────────────────────
  if (loading) return <AILoader isLive={isLive} />

  return (
    <div className="space-y-6 animate-slide-up">
      {/* Header */}
      <div className="flex items-start justify-between gap-3">
        <div>
          <h1 className="text-2xl font-extrabold text-navy-900 mb-1">AI HS Code Suggestion</h1>
          <p className="text-slate-500 text-sm">
            Based on your product details, {isLive ? 'Gemini AI' : 'our AI'} has identified the best matching Harmonized System code.
          </p>
        </div>
        {/* Live / Demo badge */}
        <div className={`flex-shrink-0 flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold border ${
          isLive
            ? 'bg-emerald-50 border-emerald-200 text-emerald-700'
            : 'bg-amber-50 border-amber-200 text-amber-700'
        }`}>
          <span className={`w-2 h-2 rounded-full ${isLive ? 'bg-emerald-500 animate-pulse' : 'bg-amber-400'}`} />
          {isLive ? 'Gemini AI — Live' : 'Demo Mode'}
        </div>
      </div>

      {/* Error banner (shown above result so wizard can still proceed) */}
      {error && (
        <ErrorBanner message={error} onRetry={fetchSuggestion} />
      )}

      {result && (
        <>
          {/* Primary suggestion card */}
          <div className={`card border-2 transition-all duration-300 ${
            accepted ? 'border-emerald-400 bg-emerald-50' : 'border-navy-200'
          }`}>
            <div className="flex items-start justify-between gap-4 mb-4">
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2 flex-wrap mb-1">
                  <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Suggested HS Code</span>
                  <span className="px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-700 text-xs font-bold">Primary Match</span>
                  {isLive && !error && (
                    <span className="px-2 py-0.5 rounded-full bg-navy-100 text-navy-700 text-xs font-bold flex items-center gap-1">
                      <IconZap className="w-3 h-3 text-saffron-500" /> Gemini
                    </span>
                  )}
                </div>
                <p className="text-4xl font-extrabold text-navy-800 font-mono tracking-wider leading-none mb-2">
                  {result.hsCode}
                </p>
              </div>
              <ConfidenceRing pct={result.confidence} />
            </div>

            {/* Explanation */}
            <div className="bg-blue-50 border border-blue-100 rounded-xl p-4 mb-4">
              <div className="flex gap-2">
                <IconInfo className="w-4 h-4 text-blue-600 flex-shrink-0 mt-0.5" />
                <p className="text-sm text-blue-800 leading-relaxed">{result.explanation}</p>
              </div>
            </div>

            {/* Manual override */}
            {overriding ? (
              <div className="flex gap-2 mb-4">
                <input
                  type="text"
                  className="form-input font-mono text-sm flex-1"
                  placeholder="Enter HS code manually, e.g. 5208.52"
                  value={manualCode}
                  onChange={e => setManualCode(e.target.value)}
                  autoFocus
                />
                <button
                  onClick={() => { setOverriding(false); setManualCode('') }}
                  className="px-3 py-2 rounded-xl text-slate-500 hover:bg-slate-100 text-sm transition-colors"
                >
                  Cancel
                </button>
              </div>
            ) : (
              <button
                onClick={() => setOverriding(true)}
                className="flex items-center gap-1.5 text-sm text-slate-500 hover:text-navy-600 mb-4 transition-colors"
              >
                <IconEdit className="w-4 h-4" />
                Override with manual code
              </button>
            )}

            <button
              onClick={handleAccept}
              disabled={accepted}
              className={`w-full py-3.5 font-bold rounded-xl flex items-center justify-center gap-2 transition-all duration-300 ${
                accepted
                  ? 'bg-emerald-500 text-white cursor-default'
                  : 'bg-navy-700 hover:bg-navy-800 text-white active:scale-[0.99]'
              }`}
            >
              {accepted ? (
                <><IconCheck className="w-5 h-5" /> HS Code Confirmed — Moving to Documents…</>
              ) : (
                <><IconCheck className="w-5 h-5" /> Accept HS Code & Continue <IconArrowRight className="w-4 h-4" /></>
              )}
            </button>
          </div>

          {/* Alternate codes */}
          {result.alternates?.length > 0 && (
            <div>
              <p className="text-sm font-semibold text-slate-700 mb-3">
                Alternate Classifications <span className="text-slate-400 font-normal">(lower confidence)</span>
              </p>
              <div className="space-y-3">
                {result.alternates.map(alt => (
                  <div key={alt.code} className="card flex items-center gap-4 py-3 px-4">
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 mb-0.5">
                        <span className="font-mono font-bold text-slate-700 text-base">{alt.code}</span>
                        <span className="text-xs text-slate-400 bg-slate-100 px-2 py-0.5 rounded-full">
                          {alt.confidence}% match
                        </span>
                      </div>
                      <p className="text-xs text-slate-500">{alt.description}</p>
                    </div>
                    <div className="w-16 flex-shrink-0">
                      <div className="h-2 bg-slate-100 rounded-full overflow-hidden">
                        <div className="h-full bg-slate-400 rounded-full" style={{ width: `${alt.confidence}%` }} />
                      </div>
                      <p className="text-xs text-slate-400 text-right mt-0.5">{alt.confidence}%</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* AI-suggested markets (only present when Gemini returned them) */}
          {result.markets?.length > 0 && (
            <div>
              <p className="text-sm font-semibold text-slate-700 mb-3">
                🌍 AI-Suggested Export Markets
              </p>
              <div className="grid sm:grid-cols-3 gap-3">
                {result.markets.map((m, i) => (
                  <div key={m.country} className="card py-3 px-4 border border-slate-100">
                    <div className="flex items-center gap-2 mb-1">
                      <span className="text-2xl">{m.flag}</span>
                      <span className="font-bold text-navy-800 text-sm">{m.country}</span>
                      {i === 0 && (
                        <span className="text-xs bg-saffron-100 text-saffron-700 font-bold px-1.5 py-0.5 rounded-full">Top</span>
                      )}
                    </div>
                    <p className="text-xs text-slate-500 leading-relaxed">{m.rationale}</p>
                  </div>
                ))}
              </div>
            </div>
          )}
        </>
      )}

      <p className="text-xs text-slate-400 text-center leading-relaxed">
        AI-generated suggestions are for guidance only. Always verify HS codes with your customs broker or DGFT before filing export documents.
      </p>
    </div>
  )
}
