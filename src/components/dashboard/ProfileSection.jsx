import React from 'react'
import { IconUser, IconShield, IconGlobe, IconCheckCircle } from '../ui/Icons'

export default function ProfileSection() {
  return (
    <div className="space-y-6 animate-slide-up">
      <h2 className="text-2xl font-extrabold text-navy-900">Profile & Settings</h2>

      {/* Business profile */}
      <div className="card">
        <div className="flex items-center gap-4 mb-6">
          <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-navy-500 to-indigo-600 flex items-center justify-center text-white text-2xl font-extrabold shadow-md">
            R
          </div>
          <div>
            <h3 className="text-lg font-extrabold text-navy-900">Rajan Nair</h3>
            <p className="text-slate-500 text-sm">Organic Spice Farmer & FPO Head · Kerala</p>
            <span className="inline-flex items-center gap-1 px-2 py-0.5 bg-emerald-100 text-emerald-700 text-xs font-semibold rounded-full mt-1">
              <IconCheckCircle className="w-3 h-3" />
              Verified MSME
            </span>
          </div>
        </div>

        <div className="grid sm:grid-cols-2 gap-4">
          {[
            { label: 'Business Name', value: 'Kerala Organic Growers FPO' },
            { label: 'MSME No.', value: 'UDYAM-KE-05-0042198' },
            { label: 'IEC Code', value: '0524012345' },
            { label: 'GST Number', value: '32AADCB2230M1ZV' },
            { label: 'State', value: 'Kerala, India' },
            { label: 'Category', value: 'Food Processing & Spices' },
          ].map(({ label, value }) => (
            <div key={label} className="bg-slate-50 rounded-xl p-3">
              <p className="text-xs text-slate-400 mb-0.5">{label}</p>
              <p className="text-sm font-semibold text-slate-800">{value}</p>
            </div>
          ))}
        </div>
      </div>

      {/* Settings */}
      <div className="card">
        <h3 className="font-bold text-slate-700 mb-4">Settings</h3>
        <div className="space-y-3">
          {[
            { label: 'Email Notifications', sub: 'Get alerts when documents are ready', enabled: true },
            { label: 'WhatsApp Alerts', sub: 'Receive market insights on WhatsApp', enabled: true },
            { label: 'Public Catalog', sub: 'Allow buyers to find your catalog online', enabled: false },
            { label: 'AI Auto-Suggestions', sub: 'Let AI suggest improvements to your listings', enabled: true },
          ].map(s => (
            <div key={s.label} className="flex items-center justify-between py-2">
              <div>
                <p className="text-sm font-semibold text-slate-700">{s.label}</p>
                <p className="text-xs text-slate-400">{s.sub}</p>
              </div>
              <div className={`w-11 h-6 rounded-full cursor-pointer transition-colors ${s.enabled ? 'bg-navy-600' : 'bg-slate-200'}`}>
                <div className={`w-4 h-4 bg-white rounded-full shadow-sm mt-1 transition-transform ${s.enabled ? 'translate-x-6' : 'translate-x-1'}`} />
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}
