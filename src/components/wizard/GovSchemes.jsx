import React from 'react'
import { GOV_SCHEMES } from '../../data/mockData'

function ExternalLinkIcon() {
  return (
    <svg className="w-3 h-3" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6" />
      <polyline points="15 3 21 3 21 9" /><line x1="10" y1="14" x2="21" y2="3" />
    </svg>
  )
}

export default function GovSchemes({ category }) {
  const schemes = GOV_SCHEMES[category] || GOV_SCHEMES['Other']

  return (
    <div className="card space-y-4">
      <div>
        <h3 className="font-extrabold text-navy-900 text-lg flex items-center gap-2">
          🏛️ Schemes You May Qualify For
        </h3>
        <p className="text-xs text-slate-400 mt-0.5">
          Government of India export incentives for <span className="font-semibold text-slate-600">{category}</span>
        </p>
      </div>

      <div className="space-y-3">
        {schemes.map((scheme, i) => (
          <div key={scheme.name} className="flex items-start gap-3 p-4 bg-gradient-to-br from-navy-50 to-indigo-50 border border-navy-100 rounded-xl">
            <div className="w-8 h-8 rounded-xl bg-navy-700 text-white flex items-center justify-center flex-shrink-0 text-sm font-extrabold">
              {i + 1}
            </div>
            <div className="flex-1 min-w-0">
              <div className="flex items-start justify-between gap-2 mb-1">
                <div>
                  <p className="font-bold text-navy-900 text-sm">{scheme.name}</p>
                  <p className="text-xs text-navy-500 font-medium">{scheme.body}</p>
                </div>
                <a
                  href={scheme.link}
                  onClick={e => e.preventDefault()}
                  className="flex-shrink-0 flex items-center gap-1 text-xs text-navy-600 hover:text-navy-800 font-semibold transition-colors whitespace-nowrap"
                >
                  Learn more <ExternalLinkIcon />
                </a>
              </div>
              <p className="text-xs text-slate-600 leading-relaxed">{scheme.benefit}</p>
            </div>
          </div>
        ))}
      </div>

      <div className="flex items-center gap-2 bg-saffron-50 border border-saffron-200 rounded-xl px-4 py-3">
        <span className="text-saffron-600 flex-shrink-0">💡</span>
        <p className="text-xs text-saffron-700">
          <span className="font-bold">Pro tip:</span> Apply for RoDTEP and RCMC first — they have the fastest turnaround and highest impact for new exporters.
        </p>
      </div>
    </div>
  )
}
