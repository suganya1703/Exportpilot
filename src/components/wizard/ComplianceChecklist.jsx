import React, { useState } from 'react'
import { COMPLIANCE_CHECKLIST } from '../../data/mockData'

function UploadIcon() {
  return (
    <svg className="w-3.5 h-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <polyline points="16 16 12 12 8 16" /><line x1="12" y1="12" x2="12" y2="21" />
      <path d="M20.39 18.39A5 5 0 0 0 18 9h-1.26A8 8 0 1 0 3 16.3" />
    </svg>
  )
}

export default function ComplianceChecklist({ category }) {
  const items = COMPLIANCE_CHECKLIST[category] || COMPLIANCE_CHECKLIST['Other']
  // Simulate some items already uploaded
  const [statuses, setStatuses] = useState(() => {
    const s = {}
    items.forEach((item, i) => {
      s[item.id] = i < 2 ? 'uploaded' : 'missing'
    })
    return s
  })
  const [uploading, setUploading] = useState(null)

  const handleUpload = (id) => {
    setUploading(id)
    setTimeout(() => {
      setStatuses(prev => ({ ...prev, [id]: 'uploaded' }))
      setUploading(null)
    }, 1400)
  }

  const missingMandatory = items.filter(i => i.mandatory && statuses[i.id] === 'missing')
  const uploadedCount = Object.values(statuses).filter(s => s === 'uploaded').length

  return (
    <div className="card space-y-4">
      <div className="flex items-start justify-between gap-2">
        <div>
          <h3 className="font-extrabold text-navy-900 text-lg">Compliance Checklist</h3>
          <p className="text-xs text-slate-400 mt-0.5">Required certifications for <span className="font-semibold text-slate-600">{category}</span> exports</p>
        </div>
        <div className="flex-shrink-0 text-center">
          <span className={`text-xs font-bold px-2.5 py-1.5 rounded-full ${
            missingMandatory.length === 0 ? 'bg-emerald-100 text-emerald-700' : 'bg-rose-100 text-rose-600'
          }`}>
            {uploadedCount}/{items.length} Complete
          </span>
        </div>
      </div>

      {/* Warning banner */}
      {missingMandatory.length > 0 && (
        <div className="flex items-start gap-2 bg-rose-50 border border-rose-200 rounded-xl px-4 py-3">
          <span className="text-rose-500 flex-shrink-0 mt-0.5">⚠️</span>
          <p className="text-sm text-rose-700 font-medium">
            <span className="font-bold">{missingMandatory.length} mandatory document{missingMandatory.length > 1 ? 's' : ''} missing.</span>
            {' '}Your shipment may be held at customs without these.
          </p>
        </div>
      )}

      {/* Items */}
      <div className="space-y-2.5">
        {items.map(item => {
          const status = statuses[item.id]
          const isUploading = uploading === item.id

          return (
            <div
              key={item.id}
              className={`flex items-start gap-3 p-3.5 rounded-xl border transition-all duration-300 ${
                status === 'uploaded'
                  ? 'bg-emerald-50 border-emerald-200'
                  : item.mandatory
                  ? 'bg-rose-50 border-rose-200'
                  : 'bg-slate-50 border-slate-200'
              }`}
            >
              {/* Status icon */}
              <div className={`flex-shrink-0 w-6 h-6 rounded-full flex items-center justify-center text-xs font-bold mt-0.5 ${
                status === 'uploaded'
                  ? 'bg-emerald-500 text-white'
                  : item.mandatory
                  ? 'bg-rose-400 text-white'
                  : 'bg-slate-300 text-white'
              }`}>
                {status === 'uploaded' ? '✓' : item.mandatory ? '!' : '○'}
              </div>

              {/* Label + hint */}
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2 flex-wrap">
                  <p className={`text-sm font-semibold ${status === 'uploaded' ? 'text-emerald-800' : 'text-slate-800'}`}>
                    {item.label}
                  </p>
                  {item.mandatory && status !== 'uploaded' && (
                    <span className="text-xs font-bold bg-rose-100 text-rose-600 px-1.5 py-0.5 rounded">Required</span>
                  )}
                  {status === 'uploaded' && (
                    <span className="text-xs font-bold bg-emerald-100 text-emerald-700 px-1.5 py-0.5 rounded">✓ Uploaded</span>
                  )}
                  {!item.mandatory && status !== 'uploaded' && (
                    <span className="text-xs font-semibold bg-slate-100 text-slate-500 px-1.5 py-0.5 rounded">Optional</span>
                  )}
                </div>
                <p className="text-xs text-slate-500 mt-0.5 leading-relaxed">{item.hint}</p>
              </div>

              {/* Upload button */}
              {status !== 'uploaded' && (
                <button
                  onClick={() => handleUpload(item.id)}
                  disabled={isUploading}
                  className={`flex-shrink-0 flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-all ${
                    isUploading
                      ? 'bg-slate-200 text-slate-400 cursor-default'
                      : item.mandatory
                      ? 'bg-rose-100 hover:bg-rose-200 text-rose-700 border border-rose-200'
                      : 'bg-white hover:bg-slate-100 text-slate-600 border border-slate-200'
                  }`}
                >
                  {isUploading ? (
                    <><span className="animate-spin inline-block w-3 h-3 border-2 border-slate-400 border-t-transparent rounded-full" /> Uploading…</>
                  ) : (
                    <><UploadIcon /> Upload</>
                  )}
                </button>
              )}
            </div>
          )
        })}
      </div>

      {missingMandatory.length === 0 && (
        <div className="flex items-center gap-2 bg-emerald-50 border border-emerald-200 rounded-xl px-4 py-3">
          <span>✅</span>
          <p className="text-sm text-emerald-700 font-semibold">All mandatory documents uploaded. You're compliant!</p>
        </div>
      )}
    </div>
  )
}
