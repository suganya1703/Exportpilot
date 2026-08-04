import React from 'react'
import { useApp } from '../../context/AppContext'
import {
  IconHome, IconPackage, IconFileText, IconGlobe,
  IconBarChart, IconSettings, IconUser, IconPlus,
  IconLayers, IconTrendingUp, IconShield, IconAward, IconZap
} from '../ui/Icons'

const NAV_ITEMS = [
  { id: 'overview',   label: 'Overview',         icon: IconHome },
  { id: 'ai',         label: 'AI HS Code',        icon: IconZap },
  { id: 'products',   label: 'My Products',       icon: IconPackage },
  { id: 'documents',  label: 'Documents Vault',   icon: IconFileText },
  { id: 'markets',    label: 'Market Insights',   icon: IconGlobe },
  { id: 'catalog',    label: 'Catalog Builder',   icon: IconLayers },
  { id: 'calculator', label: 'Cost Calculator',   icon: IconTrendingUp },
  { id: 'compliance', label: 'Compliance',        icon: IconShield },
  { id: 'buyers',     label: 'Buyer Matches',     icon: IconAward },
  { id: 'insights',   label: 'Insights',          icon: IconBarChart },
]

const BOTTOM_ITEMS = [
  { id: 'settings', label: 'Settings', icon: IconSettings },
  { id: 'profile',  label: 'Profile',  icon: IconUser },
]

export default function Sidebar() {
  const {
    sidebarOpen, setSidebarOpen, activeSection, setActiveSection,
    setActivePage, setWizardStep, products,
  } = useApp()

  const navigate = (id) => {
    setActiveSection(id)
    setActivePage('dashboard')
    setSidebarOpen(false)
  }

  const startWizard = () => {
    setWizardStep(1)
    setActivePage('wizard')
    setSidebarOpen(false)
  }

  return (
    <>
      {/* Mobile overlay */}
      {sidebarOpen && (
        <div className="fixed inset-0 z-30 bg-black/50 lg:hidden" onClick={() => setSidebarOpen(false)} />
      )}

      <aside className={`
        fixed top-16 left-0 bottom-0 z-40 w-64 bg-white border-r border-slate-100
        flex flex-col transition-transform duration-300 ease-in-out
        ${sidebarOpen ? 'translate-x-0' : '-translate-x-full'} lg:translate-x-0
      `}>
        {/* New Product button */}
        <div className="p-4 border-b border-slate-100">
          <button
            onClick={startWizard}
            className="w-full flex items-center justify-center gap-2 px-4 py-2.5 bg-navy-700 hover:bg-navy-800 text-white font-semibold text-sm rounded-xl transition-colors shadow-sm"
          >
            <IconPlus className="w-4 h-4" />
            Register New Product
          </button>
        </div>

        {/* Main nav */}
        <nav className="flex-1 overflow-y-auto p-3 space-y-0.5">
          {NAV_ITEMS.map(({ id, label, icon: Icon }) => (
            <button
              key={id}
              onClick={() => navigate(id)}
              className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-all duration-150 ${
                activeSection === id
                  ? 'bg-navy-50 text-navy-700 font-semibold'
                  : 'text-slate-600 hover:bg-slate-50 hover:text-slate-800'
              }`}
            >
              <Icon className={`w-4 h-4 flex-shrink-0 ${activeSection === id ? 'text-navy-600' : 'text-slate-400'}`} />
              <span>{label}</span>
              {id === 'ai' && (
                <span className="ml-auto text-xs font-bold bg-saffron-100 text-saffron-600 px-1.5 py-0.5 rounded-full">
                  AI
                </span>
              )}
              {id === 'products' && (
                <span className="ml-auto text-xs font-semibold bg-navy-100 text-navy-600 px-1.5 py-0.5 rounded-full">
                  {products.length}
                </span>
              )}
              {id === 'documents' && (
                <span className="ml-auto text-xs font-semibold bg-saffron-100 text-saffron-600 px-1.5 py-0.5 rounded-full">
                  {products.filter(p => p.status !== 'Draft').length * 3}
                </span>
              )}
              {id === 'buyers' && (
                <span className="ml-auto text-xs font-semibold bg-emerald-100 text-emerald-600 px-1.5 py-0.5 rounded-full">
                  New
                </span>
              )}
            </button>
          ))}
        </nav>

        {/* Recent Products mini-list */}
        <div className="px-3 pb-2">
          <p className="text-xs font-semibold text-slate-400 uppercase tracking-wider px-3 pb-2">Recent</p>
          <div className="space-y-1">
            {products.slice(0, 3).map(p => (
              <div key={p.id} className="flex items-center gap-2 px-3 py-2 rounded-lg hover:bg-slate-50 cursor-pointer">
                <div className="w-6 h-6 rounded-md bg-navy-100 flex items-center justify-center flex-shrink-0">
                  <IconPackage className="w-3 h-3 text-navy-600" />
                </div>
                <p className="text-xs font-medium text-slate-700 truncate flex-1 min-w-0">{p.name}</p>
                <span className={`text-xs flex-shrink-0 ${p.status === 'Export Ready' ? 'text-emerald-600' : p.status === 'In Progress' ? 'text-saffron-600' : 'text-slate-400'}`}>
                  {p.status === 'Export Ready' ? '✓' : p.status === 'In Progress' ? '◌' : '·'}
                </span>
              </div>
            ))}
          </div>
        </div>

        {/* Bottom nav */}
        <div className="p-3 border-t border-slate-100 space-y-0.5">
          {BOTTOM_ITEMS.map(({ id, label, icon: Icon }) => (
            <button
              key={id}
              onClick={() => navigate(id)}
              className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-all duration-150 ${
                activeSection === id
                  ? 'bg-navy-50 text-navy-700 font-semibold'
                  : 'text-slate-600 hover:bg-slate-50 hover:text-slate-800'
              }`}
            >
              <Icon className={`w-4 h-4 flex-shrink-0 ${activeSection === id ? 'text-navy-600' : 'text-slate-400'}`} />
              <span>{label}</span>
            </button>
          ))}
        </div>

        {/* MSME badge */}
        <div className="mx-3 mb-3 p-3 rounded-xl bg-gradient-to-br from-navy-50 to-indigo-50 border border-navy-100">
          <p className="text-xs font-semibold text-navy-700">🇮🇳 Make in India</p>
          <p className="text-xs text-slate-500 mt-0.5">Empowering MSMEs, FPOs & artisans to go global</p>
        </div>
      </aside>
    </>
  )
}
