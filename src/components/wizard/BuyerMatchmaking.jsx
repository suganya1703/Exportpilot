import React, { useState } from 'react'
import { MOCK_BUYERS } from '../../data/mockData'

function ShieldCheck() {
  return (
    <svg className="w-3.5 h-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
      <polyline points="9 12 11 14 15 10" />
    </svg>
  )
}

function Toast({ name, onDone }) {
  React.useEffect(() => {
    const t = setTimeout(onDone, 3000)
    return () => clearTimeout(t)
  }, [onDone])
  return (
    <div className="fixed bottom-24 right-6 z-[60] flex items-center gap-3 bg-emerald-700 text-white px-4 py-3 rounded-2xl shadow-lg animate-slide-up max-w-xs">
      <span className="text-lg">🤝</span>
      <div>
        <p className="font-bold text-sm">Introduction Request Sent!</p>
        <p className="text-xs text-emerald-200 mt-0.5">We've forwarded your profile to <span className="font-semibold">{name}</span>. Expect a response in 2–3 business days.</p>
      </div>
    </div>
  )
}

export default function BuyerMatchmaking({ category }) {
  const buyers = (MOCK_BUYERS[category] || MOCK_BUYERS['Other']).slice(0, 4)
  const [requested, setRequested] = useState([])
  const [toast, setToast] = useState(null)

  const handleRequest = (buyer) => {
    if (requested.includes(buyer.id)) return
    setRequested(prev => [...prev, buyer.id])
    setToast(buyer)
  }

  return (
    <div className="card space-y-4">
      {toast && <Toast name={toast.company} onDone={() => setToast(null)} />}

      <div className="flex items-start justify-between gap-2">
        <div>
          <h3 className="font-extrabold text-navy-900 text-lg">Recommended Buyers</h3>
          <p className="text-xs text-slate-400 mt-0.5">Verified importers matched to your product & target markets</p>
        </div>
        <span className="flex-shrink-0 text-xs font-bold px-2.5 py-1.5 rounded-full bg-navy-100 text-navy-700">
          {buyers.filter(b => b.verified).length} Verified
        </span>
      </div>

      <div className="space-y-3">
        {buyers.map((buyer, idx) => (
          <div key={buyer.id} className="border border-slate-200 rounded-xl p-4 hover:border-navy-300 hover:shadow-sm transition-all duration-200">
            <div className="flex items-start gap-3">
              {/* Avatar */}
              <div className="w-11 h-11 rounded-xl bg-gradient-to-br from-navy-100 to-indigo-100 flex items-center justify-center flex-shrink-0 text-lg font-extrabold text-navy-700">
                {buyer.flag}
              </div>

              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2 flex-wrap mb-0.5">
                  <p className="font-bold text-navy-900 text-sm">{buyer.company}</p>
                  {buyer.verified && (
                    <span className="flex items-center gap-1 text-xs font-semibold text-emerald-700 bg-emerald-50 border border-emerald-200 px-1.5 py-0.5 rounded-full">
                      <ShieldCheck />Verified
                    </span>
                  )}
                  {idx === 0 && (
                    <span className="text-xs font-bold bg-saffron-100 text-saffron-700 px-2 py-0.5 rounded-full">Top Match</span>
                  )}
                </div>

                <p className="text-xs text-slate-500 mb-2">{buyer.country} · Typical volume: <span className="font-semibold text-slate-700">{buyer.volume}</span></p>

                <div className="bg-slate-50 rounded-lg px-3 py-2 mb-3">
                  <p className="text-xs text-slate-500">
                    <span className="font-semibold text-slate-700">Imports: </span>
                    {buyer.imports}
                  </p>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    onClick={() => handleRequest(buyer)}
                    disabled={requested.includes(buyer.id)}
                    className={`flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-bold transition-all ${
                      requested.includes(buyer.id)
                        ? 'bg-emerald-100 text-emerald-700 cursor-default'
                        : 'bg-navy-700 hover:bg-navy-800 text-white active:scale-95'
                    }`}
                  >
                    {requested.includes(buyer.id) ? '✓ Request Sent' : '🤝 Request Introduction'}
                  </button>
                  <a
                    href="#"
                    className="text-xs text-navy-500 hover:text-navy-700 font-semibold underline underline-offset-2 transition-colors"
                    onClick={e => e.preventDefault()}
                  >
                    View Profile
                  </a>
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>

      <p className="text-xs text-slate-400 text-center">
        Buyer profiles are verified by ExportPilot's trade team. Introduction requests are sent within 24 hours.
      </p>
    </div>
  )
}
