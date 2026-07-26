import React, { useState, useEffect } from 'react'
import { useApp } from '../../context/AppContext'
import { HS_CODE_DATA } from '../../data/mockData'
import { IconCheck, IconArrowRight, IconInfo, IconEdit, IconZap } from '../ui/Icons'

function AILoader() {
  const messages = [
    'Analyzing product description...',
    'Matching against 8,000+ HS codes...',
    'Cross-referencing DGFT trade schedule...',
    'Calculating confidence scores...',
    'Almost done...',
  ]
  const [msgIdx, setMsgIdx] = useState(0)

  useEffect(() => {
    const interval = setInterval(() => {
      setMsgIdx(i => (i < messages.length - 1 ? i + 1 : i))
    }, 500)
    return () => clearInterval(interval)
  }, [])

  return (
    <div className="flex flex-col items-center justify-center py-20 gap-6">
      {/* Animated rings */}
      <div className="relative w-24 h-24">
        <div className="absolute inset-0 rounded-full border-4 border-navy-200" />
        <div className="absolute inset-0 rounded-full border-4 border-t-saffron-500 border-r-transparent border-b-transparent border-l-transparent animate-spin" />
        <div className="absolute inset-2 rounded-full border-4 border-t-navy-600 border-r-transparent border-b-transparent border-l-transparent animate-spin" style={{ animationDirection: 'reverse', animationDuration: '1.5s' }} />
        <div className="absolute inset-0 flex items-center justify-center">
          <IconZap className="w-8 h-8 text-saffron-500" />
        </div>
      </div>

      <div className="text-center">
        <h3 className="text-lg font-bold text-navy-900 mb-1">AI Analyzing Your Product</h3>
        <p className="text-sm text-slate-500 animate-pulse transition-all">{messages[msgIdx]}</p>
      </div>

      {/* Progress dots */}
      <div className="flex gap-1.5">
        {messages.map((_, i) => (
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

export default function Step2HSCode() {
  const { currentProduct, updateProduct, setWizardStep } = useApp()
  const [loading, setLoading] = useState(true)
  const [accepted, setAccepted] = useState(false)
  const [overriding, setOverriding] = useState(false)
  const [manualCode, setManualCode] = useState('')

  const category = currentProduct?.category || 'Other'
  const hsData = HS_CODE_DATA[category] || HS_CODE_DATA['Other']

  useEffect(() => {
    const t = setTimeout(() => setLoading(false), 2800)
    return () => clearTimeout(t)
  }, [])

  const handleAccept = () => {
    setAccepted(true)
    const code = overriding ? manualCode : hsData.primary.code
    updateProduct(currentProduct.id, {
      hsCode: code,
      status: 'In Progress',
      readiness: Math.max(currentProduct.readiness || 0, 30),
    })
    setTimeout(() => setWizardStep(3), 600)
  }

  if (loading) return <AILoader />

  return (
    <div className="space-y-6 animate-slide-up">
      <div>
        <h1 className="text-2xl font-extrabold text-navy-900 mb-1">AI HS Code Suggestion</h1>
        <p className="text-slate-500">Based on your product details, our AI has identified the best matching Harmonized System code.</p>
      </div>

      {/* Primary suggestion */}
      <div className={`card border-2 transition-all duration-300 ${accepted ? 'border-emerald-400 bg-emerald-50' : 'border-navy-200'}`}>
        <div className="flex items-start justify-between gap-4 mb-4">
          <div>
            <div className="flex items-center gap-2 mb-1">
              <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Suggested HS Code</span>
              <span className="px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-700 text-xs font-bold">
                Primary Match
              </span>
            </div>
            <p className="text-4xl font-extrabold text-navy-800 font-mono tracking-wider">
              {hsData.primary.code}
            </p>
            <p className="text-sm text-slate-500 mt-1">{hsData.primary.description}</p>
          </div>

          {/* Confidence gauge */}
          <div className="flex-shrink-0 text-center">
            <div className="relative w-20 h-20">
              <svg viewBox="0 0 36 36" className="w-20 h-20 -rotate-90">
                <circle cx="18" cy="18" r="15.9" fill="none" stroke="#e2e8f0" strokeWidth="3" />
                <circle
                  cx="18" cy="18" r="15.9"
                  fill="none"
                  stroke="#10b981"
                  strokeWidth="3"
                  strokeDasharray={`${hsData.primary.confidence} ${100 - hsData.primary.confidence}`}
                  strokeLinecap="round"
                />
              </svg>
              <div className="absolute inset-0 flex flex-col items-center justify-center">
                <span className="text-lg font-extrabold text-emerald-700">{hsData.primary.confidence}%</span>
              </div>
            </div>
            <p className="text-xs text-slate-500 font-medium mt-0.5">Confidence</p>
          </div>
        </div>

        {/* Explanation */}
        <div className="bg-blue-50 border border-blue-100 rounded-xl p-4 mb-4">
          <div className="flex gap-2">
            <IconInfo className="w-4 h-4 text-blue-600 flex-shrink-0 mt-0.5" />
            <p className="text-sm text-blue-800 leading-relaxed">{hsData.explanation}</p>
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
              onClick={() => setOverriding(false)}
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
              : 'bg-navy-700 hover:bg-navy-800 text-white'
          }`}
        >
          {accepted ? (
            <>
              <IconCheck className="w-5 h-5" />
              HS Code Confirmed — Moving to Documents...
            </>
          ) : (
            <>
              <IconCheck className="w-5 h-5" />
              Accept HS Code & Continue
              <IconArrowRight className="w-4 h-4" />
            </>
          )}
        </button>
      </div>

      {/* Alternate codes */}
      <div>
        <p className="text-sm font-semibold text-slate-700 mb-3">
          Alternate Classifications <span className="text-slate-400 font-normal">(lower confidence)</span>
        </p>
        <div className="space-y-3">
          {hsData.alternates.map(alt => (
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
              {/* Mini confidence bar */}
              <div className="w-16 flex-shrink-0">
                <div className="h-2 bg-slate-100 rounded-full overflow-hidden">
                  <div
                    className="h-full bg-slate-400 rounded-full"
                    style={{ width: `${alt.confidence}%` }}
                  />
                </div>
                <p className="text-xs text-slate-400 text-right mt-0.5">{alt.confidence}%</p>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Disclaimer */}
      <p className="text-xs text-slate-400 text-center leading-relaxed">
        AI-generated suggestions are for guidance only. Always verify HS codes with your customs broker or DGFT before filing export documents.
      </p>
    </div>
  )
}
