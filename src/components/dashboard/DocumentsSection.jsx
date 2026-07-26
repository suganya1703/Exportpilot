import React, { useState } from 'react'
import { useApp } from '../../context/AppContext'
import { IconFileText, IconDownload, IconEdit } from '../ui/Icons'

const DOC_TYPES = ['Commercial Invoice', 'Packing List', 'Certificate of Origin']

export default function DocumentsSection() {
  const { products } = useApp()
  const readyProducts = products.filter(p => p.status !== 'Draft')

  const allDocs = readyProducts.flatMap(p =>
    DOC_TYPES.map(dt => ({
      id: `${p.id}-${dt}`,
      product: p.name,
      type: dt,
      date: '25 Jan 2025',
      size: `${Math.floor(Math.random() * 50 + 80)} KB`,
      status: 'Ready',
    }))
  )

  return (
    <div className="space-y-6 animate-slide-up">
      <div>
        <h2 className="text-2xl font-extrabold text-navy-900">Documents Vault</h2>
        <p className="text-slate-500 text-sm mt-0.5">{allDocs.length} documents generated and stored</p>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-3 gap-4">
        {DOC_TYPES.map(dt => (
          <div key={dt} className="card text-center py-4">
            <p className="text-2xl font-extrabold text-navy-800">{readyProducts.length}</p>
            <p className="text-xs font-semibold text-slate-500 mt-1">{dt.split(' ').slice(-1)[0]}</p>
            <p className="text-xs text-slate-400">{dt.split(' ').slice(0,-1).join(' ')}</p>
          </div>
        ))}
      </div>

      {/* Documents list */}
      <div className="card p-0 overflow-hidden">
        <div className="px-6 py-4 border-b border-slate-100 flex items-center justify-between">
          <h3 className="font-bold text-slate-700">All Documents</h3>
          <button className="flex items-center gap-1.5 text-sm text-navy-600 hover:text-navy-800 font-semibold">
            <IconDownload className="w-4 h-4" />
            Download All
          </button>
        </div>
        <div className="divide-y divide-slate-100">
          {allDocs.map(doc => (
            <div key={doc.id} className="flex items-center gap-4 px-6 py-4 hover:bg-slate-50 transition-colors">
              <div className="w-10 h-10 rounded-xl bg-navy-100 flex items-center justify-center flex-shrink-0">
                <IconFileText className="w-5 h-5 text-navy-600" />
              </div>
              <div className="flex-1 min-w-0">
                <p className="font-semibold text-slate-800 text-sm truncate">{doc.type}</p>
                <p className="text-xs text-slate-400">{doc.product} · {doc.date} · {doc.size}</p>
              </div>
              <div className="flex items-center gap-2 flex-shrink-0">
                <span className="px-2 py-0.5 bg-emerald-100 text-emerald-700 text-xs font-semibold rounded-full">
                  Ready
                </span>
                <button className="p-1.5 text-slate-400 hover:text-navy-600 hover:bg-navy-50 rounded-lg transition-colors">
                  <IconDownload className="w-4 h-4" />
                </button>
                <button className="p-1.5 text-slate-400 hover:text-navy-600 hover:bg-navy-50 rounded-lg transition-colors">
                  <IconEdit className="w-4 h-4" />
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>

      {readyProducts.length === 0 && (
        <div className="text-center py-16 text-slate-400">
          <IconFileText className="w-12 h-12 mx-auto mb-3 opacity-30" />
          <p className="font-semibold">No documents yet</p>
          <p className="text-sm mt-1">Register and process a product to generate export documents.</p>
        </div>
      )}
    </div>
  )
}
