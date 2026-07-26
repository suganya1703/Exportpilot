import React, { useState, useRef, useEffect } from 'react'
import { useApp } from '../../context/AppContext'
import { IconMenu, IconX, IconZap, IconPlus } from '../ui/Icons'

function BellIcon({ className = 'w-5 h-5' }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9" />
      <path d="M13.73 21a2 2 0 0 1-3.46 0" />
    </svg>
  )
}

function SignalIcon({ low }) {
  return (
    <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <line x1="1" y1="6" x2="1" y2="18" strokeOpacity={low ? '0.3' : '1'} />
      <line x1="6" y1="10" x2="6" y2="18" strokeOpacity={low ? '0.3' : '1'} />
      <line x1="11" y1="4" x2="11" y2="18" strokeOpacity={low ? '0.3' : '1'} />
      <line x1="16" y1="8" x2="16" y2="18" strokeOpacity={low ? '0.4' : '1'} />
      <line x1="21" y1="2" x2="21" y2="18" strokeOpacity={low ? '0.4' : '1'} />
    </svg>
  )
}

const TYPE_COLORS = {
  success: 'text-emerald-500',
  match:   'text-saffron-500',
  info:    'text-navy-400',
}
const TYPE_DOT = {
  success: 'bg-emerald-500',
  match:   'bg-saffron-500',
  info:    'bg-navy-500',
}

export default function Navbar() {
  const {
    sidebarOpen, setSidebarOpen, activePage, setActivePage, setWizardStep,
    notifications, markAllRead, markRead, unreadCount,
    lowBandwidth, setLowBandwidth,
  } = useApp()

  const [bellOpen, setBellOpen] = useState(false)
  const bellRef = useRef(null)

  // Close dropdown on outside click
  useEffect(() => {
    const handler = (e) => {
      if (bellRef.current && !bellRef.current.contains(e.target)) setBellOpen(false)
    }
    document.addEventListener('mousedown', handler)
    return () => document.removeEventListener('mousedown', handler)
  }, [])

  const handleLogo = () => setActivePage('landing')
  const handleNewProduct = () => { setWizardStep(1); setActivePage('wizard') }

  return (
    <nav className="fixed top-0 left-0 right-0 z-50 bg-navy-900 border-b border-navy-800">
      <div className="flex items-center justify-between h-16 px-4 lg:px-6">

        {/* Left */}
        <div className="flex items-center gap-3">
          <button
            onClick={() => setSidebarOpen(!sidebarOpen)}
            className="lg:hidden p-2 rounded-lg text-slate-300 hover:text-white hover:bg-navy-800 transition-colors"
            aria-label="Toggle sidebar"
          >
            {sidebarOpen ? <IconX className="w-5 h-5" /> : <IconMenu className="w-5 h-5" />}
          </button>

          <button onClick={handleLogo} className="flex items-center gap-2.5 group">
            <div className="w-8 h-8 rounded-lg bg-saffron-500 flex items-center justify-center shadow-sm group-hover:bg-saffron-400 transition-colors">
              <IconZap className="w-4 h-4 text-white" />
            </div>
            <div className="flex items-baseline gap-1">
              <span className="text-white font-bold text-lg leading-none">ExportPilot</span>
              <span className="text-saffron-400 font-bold text-lg leading-none">AI</span>
            </div>
            <span className="hidden sm:inline-flex items-center px-1.5 py-0.5 rounded text-xs font-semibold bg-emerald-500/20 text-emerald-400 border border-emerald-500/30">
              Beta
            </span>
          </button>
        </div>

        {/* Right */}
        <div className="flex items-center gap-1.5">

          {/* Low bandwidth toggle */}
          <button
            onClick={() => setLowBandwidth(b => !b)}
            title={lowBandwidth ? 'Low Bandwidth Mode ON — click to disable' : 'Enable Low Bandwidth Mode'}
            className={`hidden sm:flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-semibold transition-all border ${
              lowBandwidth
                ? 'bg-amber-500/20 border-amber-500/40 text-amber-300'
                : 'bg-transparent border-transparent text-slate-400 hover:text-slate-300 hover:bg-navy-800'
            }`}
          >
            <SignalIcon low={lowBandwidth} />
            <span className="hidden md:inline">{lowBandwidth ? 'Low BW' : 'Full'}</span>
          </button>

          {/* New Product */}
          {activePage !== 'landing' && (
            <button
              onClick={handleNewProduct}
              className="hidden sm:inline-flex items-center gap-1.5 px-3 py-2 rounded-lg bg-saffron-500 hover:bg-saffron-400 text-white text-sm font-semibold transition-colors"
            >
              <IconPlus className="w-4 h-4" />
              New Product
            </button>
          )}

          {/* Dashboard */}
          {activePage === 'landing' ? (
            <button onClick={() => setActivePage('dashboard')} className="px-4 py-2 rounded-lg bg-navy-700 hover:bg-navy-600 text-white text-sm font-semibold transition-colors">
              Dashboard
            </button>
          ) : (
            <button onClick={() => setActivePage('dashboard')} className="px-3 py-2 rounded-lg text-slate-300 hover:text-white hover:bg-navy-800 text-sm font-medium transition-colors">
              Dashboard
            </button>
          )}

          {/* Notification Bell */}
          <div className="relative" ref={bellRef}>
            <button
              onClick={() => setBellOpen(o => !o)}
              className="relative p-2 rounded-lg text-slate-300 hover:text-white hover:bg-navy-800 transition-colors"
              aria-label="Notifications"
            >
              <BellIcon className="w-5 h-5" />
              {unreadCount > 0 && (
                <span className="absolute top-1 right-1 w-4 h-4 rounded-full bg-saffron-500 text-white text-xs font-bold flex items-center justify-center leading-none">
                  {unreadCount > 9 ? '9+' : unreadCount}
                </span>
              )}
            </button>

            {/* Dropdown */}
            {bellOpen && (
              <div className="absolute right-0 top-full mt-2 w-80 bg-white rounded-2xl shadow-[0_20px_60px_-10px_rgba(0,0,0,0.2)] border border-slate-200 overflow-hidden z-50 animate-slide-up">
                <div className="flex items-center justify-between px-4 py-3 border-b border-slate-100">
                  <p className="font-bold text-navy-900 text-sm">Notifications</p>
                  <div className="flex items-center gap-2">
                    {unreadCount > 0 && (
                      <span className="text-xs font-bold bg-saffron-100 text-saffron-700 px-2 py-0.5 rounded-full">
                        {unreadCount} new
                      </span>
                    )}
                    <button onClick={markAllRead} className="text-xs text-navy-500 hover:text-navy-700 font-semibold transition-colors">
                      Mark all read
                    </button>
                  </div>
                </div>

                <div className="max-h-80 overflow-y-auto divide-y divide-slate-50">
                  {notifications.map(n => (
                    <button
                      key={n.id}
                      onClick={() => markRead(n.id)}
                      className={`w-full flex items-start gap-3 px-4 py-3 text-left hover:bg-slate-50 transition-colors ${!n.read ? 'bg-navy-50/60' : ''}`}
                    >
                      {/* Unread dot */}
                      <div className="flex-shrink-0 mt-1.5">
                        {!n.read
                          ? <span className={`w-2 h-2 rounded-full block ${TYPE_DOT[n.type] || 'bg-slate-400'}`} />
                          : <span className="w-2 h-2 rounded-full block bg-transparent border border-slate-200" />
                        }
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className={`text-xs leading-snug ${!n.read ? 'font-semibold text-slate-800' : 'text-slate-500'}`}>
                          {n.text}
                        </p>
                        <p className="text-xs text-slate-400 mt-0.5">{n.time}</p>
                      </div>
                    </button>
                  ))}
                </div>

                <div className="px-4 py-2.5 border-t border-slate-100 bg-slate-50 text-center">
                  <button className="text-xs text-navy-600 hover:text-navy-800 font-semibold transition-colors">
                    View all activity →
                  </button>
                </div>
              </div>
            )}
          </div>

          {/* Avatar */}
          <div className="w-8 h-8 rounded-full bg-gradient-to-br from-navy-500 to-indigo-600 flex items-center justify-center text-white text-sm font-bold shadow-sm cursor-pointer">
            R
          </div>
        </div>
      </div>

      {/* Low bandwidth banner */}
      {lowBandwidth && (
        <div className="bg-amber-500/90 text-amber-950 text-xs font-semibold px-4 py-1.5 flex items-center justify-between">
          <span>📶 Low Bandwidth Mode — images hidden, UI simplified for slow connections</span>
          <button onClick={() => setLowBandwidth(false)} className="underline hover:no-underline ml-4 flex-shrink-0">Disable</button>
        </div>
      )}
    </nav>
  )
}
