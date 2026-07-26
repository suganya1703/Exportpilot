import React, { useState } from 'react'
import { useApp } from '../../context/AppContext'
import { IconDownload, IconEdit, IconArrowRight, IconCheckCircle, IconFileText } from '../ui/Icons'

const DOC_TYPES = ['Commercial Invoice', 'Packing List', 'Certificate of Origin']

const today = new Date().toLocaleDateString('en-IN', { day: '2-digit', month: 'long', year: 'numeric' })
const invoiceNo = `EP-${new Date().getFullYear()}-${String(Math.floor(Math.random() * 9000) + 1000)}`
const refNo = `CO-${String(Math.floor(Math.random() * 9000) + 1000)}`

function CommercialInvoice({ product }) {
  return (
    <div className="bg-white border border-slate-200 rounded-xl overflow-hidden text-xs leading-relaxed">
      {/* Header */}
      <div className="bg-navy-900 text-white px-6 py-4 flex justify-between items-start">
        <div>
          <p className="font-extrabold text-base">COMMERCIAL INVOICE</p>
          <p className="text-slate-300 mt-0.5">Invoice No: {invoiceNo}</p>
          <p className="text-slate-300">Date: {today}</p>
        </div>
        <div className="text-right">
          <p className="font-bold text-saffron-400">ExportPilot AI</p>
          <p className="text-slate-300 text-xs">exporter@exportpilot.ai</p>
          <p className="text-slate-300 text-xs">DGFT IEC: 0524012345</p>
        </div>
      </div>

      <div className="p-6 space-y-4">
        {/* Exporter / Importer */}
        <div className="grid grid-cols-2 gap-4">
          <div>
            <p className="font-bold text-slate-600 uppercase tracking-wide mb-1 text-xs">Exporter (Seller)</p>
            <p className="font-semibold text-slate-800">{product?.name || 'Product Seller'}</p>
            <p className="text-slate-500">{product?.origin || 'India'}, India</p>
            <p className="text-slate-500">GST: 29AADCB2230M1ZV</p>
            <p className="text-slate-500">IEC: 0524012345</p>
          </div>
          <div>
            <p className="font-bold text-slate-600 uppercase tracking-wide mb-1 text-xs">Importer (Buyer)</p>
            <p className="font-semibold text-slate-800">Global Trading LLC</p>
            <p className="text-slate-500">Dubai, United Arab Emirates</p>
            <p className="text-slate-500">PO#: GT-2024-8821</p>
          </div>
        </div>

        {/* Divider */}
        <div className="border-t border-dashed border-slate-200" />

        {/* Shipment details */}
        <div className="grid grid-cols-3 gap-3">
          {[
            { label: 'Shipping Terms', value: 'FOB Mumbai' },
            { label: 'Country of Origin', value: 'India' },
            { label: 'HS Code', value: product?.hsCode || '—' },
            { label: 'Payment Terms', value: 'LC at Sight' },
            { label: 'Port of Loading', value: 'Nhava Sheva, Mumbai' },
            { label: 'Port of Discharge', value: 'Jebel Ali, UAE' },
          ].map(({ label, value }) => (
            <div key={label}>
              <p className="text-slate-400 uppercase text-xs tracking-wide">{label}</p>
              <p className="font-semibold text-slate-700 text-xs mt-0.5">{value}</p>
            </div>
          ))}
        </div>

        {/* Line items table */}
        <div className="border border-slate-200 rounded-lg overflow-hidden">
          <table className="w-full text-xs">
            <thead className="bg-slate-50">
              <tr>
                {['Description', 'Qty', 'Unit Price', 'Amount'].map(h => (
                  <th key={h} className="px-3 py-2 text-left font-semibold text-slate-600">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              <tr className="border-t border-slate-100">
                <td className="px-3 py-2">
                  <p className="font-medium text-slate-700">{product?.name || 'Product'}</p>
                  <p className="text-slate-400 text-xs">HS: {product?.hsCode || 'TBD'} | Origin: {product?.origin || 'India'}</p>
                </td>
                <td className="px-3 py-2 text-slate-600">{product?.quantity || '—'}</td>
                <td className="px-3 py-2 text-slate-600">{product?.price || '—'}</td>
                <td className="px-3 py-2 font-semibold text-slate-800">As per PO</td>
              </tr>
            </tbody>
            <tfoot className="bg-slate-50 border-t border-slate-200">
              <tr>
                <td colSpan={2} />
                <td className="px-3 py-2 font-semibold text-slate-600">Total FOB:</td>
                <td className="px-3 py-2 font-bold text-navy-800">As per PO</td>
              </tr>
            </tfoot>
          </table>
        </div>

        <p className="text-slate-400 italic text-xs">
          I/We hereby certify that the information given above is true and correct and that the contents and value of this shipment are truly described.
        </p>
      </div>
    </div>
  )
}

function PackingList({ product }) {
  return (
    <div className="bg-white border border-slate-200 rounded-xl overflow-hidden text-xs leading-relaxed">
      <div className="bg-navy-700 text-white px-6 py-4 flex justify-between items-start">
        <div>
          <p className="font-extrabold text-base">PACKING LIST</p>
          <p className="text-slate-200 mt-0.5">Ref: PL-{invoiceNo.replace('EP-', '')}</p>
          <p className="text-slate-200">Date: {today}</p>
        </div>
        <div className="text-right">
          <p className="font-bold text-saffron-400">ExportPilot AI</p>
        </div>
      </div>
      <div className="p-6 space-y-4">
        <div className="grid grid-cols-2 gap-4">
          <div>
            <p className="font-bold text-slate-500 uppercase text-xs tracking-wide mb-1">Shipper</p>
            <p className="font-semibold text-slate-800">{product?.name || 'Seller'} — {product?.origin || 'India'}</p>
          </div>
          <div>
            <p className="font-bold text-slate-500 uppercase text-xs tracking-wide mb-1">Consignee</p>
            <p className="font-semibold text-slate-800">Global Trading LLC, Dubai UAE</p>
          </div>
        </div>
        <div className="border border-slate-200 rounded-lg overflow-hidden">
          <table className="w-full text-xs">
            <thead className="bg-slate-50">
              <tr>
                {['Mark & No.', 'Description', 'Cartons', 'Gross Wt.', 'Net Wt.', 'CBM'].map(h => (
                  <th key={h} className="px-3 py-2 text-left font-semibold text-slate-600 whitespace-nowrap">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {[1, 2, 3].map(n => (
                <tr key={n} className="border-t border-slate-100">
                  <td className="px-3 py-2 text-slate-500">BOX-{String(n).padStart(3,'0')}</td>
                  <td className="px-3 py-2 font-medium text-slate-700">{product?.name || 'Product'}</td>
                  <td className="px-3 py-2 text-slate-600">{Math.floor(Math.random()*50)+20}</td>
                  <td className="px-3 py-2 text-slate-600">{(Math.random()*20+10).toFixed(1)} kg</td>
                  <td className="px-3 py-2 text-slate-600">{(Math.random()*18+8).toFixed(1)} kg</td>
                  <td className="px-3 py-2 text-slate-600">{(Math.random()*0.5+0.2).toFixed(3)}</td>
                </tr>
              ))}
              <tr className="border-t border-slate-200 bg-slate-50 font-bold">
                <td colSpan={2} className="px-3 py-2 text-slate-700">TOTAL</td>
                <td className="px-3 py-2 text-navy-700">3 Cartons</td>
                <td className="px-3 py-2 text-navy-700">~78.4 kg</td>
                <td className="px-3 py-2 text-navy-700">~69.2 kg</td>
                <td className="px-3 py-2 text-navy-700">1.247</td>
              </tr>
            </tbody>
          </table>
        </div>
        <p className="text-slate-400 italic">All packages are in good condition and properly marked. Export packing as per buyer's specifications.</p>
      </div>
    </div>
  )
}

function CertificateOfOrigin({ product }) {
  return (
    <div className="bg-white border-2 border-navy-200 rounded-xl overflow-hidden text-xs leading-relaxed">
      {/* Ornamental header */}
      <div className="bg-gradient-to-r from-navy-800 to-indigo-800 text-white px-6 py-5 text-center">
        <p className="text-saffron-300 font-bold tracking-widest text-xs uppercase mb-1">Government of India</p>
        <p className="font-extrabold text-lg">CERTIFICATE OF ORIGIN</p>
        <p className="text-slate-300 text-xs mt-0.5">Non-Preferential</p>
      </div>

      {/* Watermark style logo area */}
      <div className="p-6 space-y-4">
        <div className="text-center border-2 border-dashed border-saffron-200 rounded-xl p-4 bg-saffron-50">
          <p className="text-4xl mb-2">🇮🇳</p>
          <p className="font-bold text-navy-800">Republic of India</p>
          <p className="text-slate-500">Ministry of Commerce & Industry</p>
          <p className="text-slate-400">Certificate No: {refNo}</p>
        </div>

        <div className="grid grid-cols-2 gap-4">
          {[
            { label: 'Exporter', value: `${product?.name || 'Seller'}, ${product?.origin || 'India'}, India` },
            { label: 'Country of Destination', value: 'United Arab Emirates' },
            { label: 'Description of Goods', value: product?.name || 'Goods' },
            { label: 'HS Code', value: product?.hsCode || 'To be confirmed' },
            { label: 'Quantity', value: product?.quantity || '—' },
            { label: 'Country of Origin', value: 'INDIA ✓' },
          ].map(({ label, value }) => (
            <div key={label}>
              <p className="text-slate-400 uppercase tracking-wide text-xs">{label}</p>
              <p className="font-semibold text-slate-800 mt-0.5">{value}</p>
            </div>
          ))}
        </div>

        <div className="border-t border-slate-200 pt-4">
          <p className="text-slate-500">
            The undersigned authority hereby certifies that the goods described above originate in India as per applicable rules of origin.
          </p>
          <div className="flex justify-between items-end mt-4 pt-4 border-t border-dashed border-slate-200">
            <div>
              <p className="text-slate-400 text-xs">Issuing Authority</p>
              <p className="font-bold text-slate-700 text-sm mt-1">Export Inspection Council of India</p>
              <p className="text-slate-400 text-xs">Chennai Regional Office</p>
            </div>
            <div className="text-right">
              <div className="w-24 h-10 border-b border-slate-400 mb-1" />
              <p className="text-slate-400 text-xs">Authorized Signature & Stamp</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

export default function Step3Documents() {
  const { currentProduct, updateProduct, setWizardStep } = useApp()
  const [activeDoc, setActiveDoc] = useState('Commercial Invoice')
  const [downloaded, setDownloaded] = useState([])

  const handleDownload = (docName) => {
    setDownloaded(d => [...new Set([...d, docName])])
    // Mock toast
    setTimeout(() => {}, 2000)
  }

  const handleContinue = () => {
    updateProduct(currentProduct.id, {
      readiness: Math.max(currentProduct.readiness || 0, 55),
    })
    setWizardStep(4)
  }

  return (
    <div className="space-y-6 animate-slide-up">
      <div className="flex items-start justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-navy-900 mb-1">Auto-Generated Documents</h1>
          <p className="text-slate-500">All 3 export documents have been auto-populated with your product data.</p>
        </div>
        <div className="flex-shrink-0 flex items-center gap-1.5 px-3 py-1.5 bg-emerald-50 border border-emerald-200 rounded-xl text-emerald-700 text-xs font-semibold">
          <IconCheckCircle className="w-4 h-4" />
          3 Docs Ready
        </div>
      </div>

      {/* Tab bar */}
      <div className="flex gap-2 overflow-x-auto pb-1">
        {DOC_TYPES.map(doc => (
          <button
            key={doc}
            onClick={() => setActiveDoc(doc)}
            className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-semibold whitespace-nowrap transition-all duration-200 border ${
              activeDoc === doc
                ? 'bg-navy-700 text-white border-navy-700 shadow-sm'
                : 'bg-white text-slate-600 border-slate-200 hover:bg-slate-50'
            }`}
          >
            <IconFileText className="w-4 h-4" />
            {doc}
            {downloaded.includes(doc) && <span className="text-emerald-400">✓</span>}
          </button>
        ))}
      </div>

      {/* Document preview */}
      <div className="animate-fade-in">
        {activeDoc === 'Commercial Invoice' && <CommercialInvoice product={currentProduct} />}
        {activeDoc === 'Packing List' && <PackingList product={currentProduct} />}
        {activeDoc === 'Certificate of Origin' && <CertificateOfOrigin product={currentProduct} />}
      </div>

      {/* Document actions */}
      <div className="flex gap-3">
        <button
          onClick={() => handleDownload(activeDoc)}
          className={`flex-1 py-3 rounded-xl font-semibold text-sm flex items-center justify-center gap-2 transition-all duration-200 border ${
            downloaded.includes(activeDoc)
              ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
              : 'bg-white text-navy-700 border-navy-200 hover:bg-navy-50'
          }`}
        >
          <IconDownload className="w-4 h-4" />
          {downloaded.includes(activeDoc) ? 'Downloaded ✓' : `Download ${activeDoc}`}
        </button>
        <button className="px-4 py-3 rounded-xl text-slate-500 bg-white border border-slate-200 hover:bg-slate-50 font-semibold text-sm flex items-center gap-2 transition-colors">
          <IconEdit className="w-4 h-4" />
          Edit
        </button>
      </div>

      {/* Download all */}
      <div className="flex items-center gap-3 p-4 bg-slate-50 rounded-xl border border-slate-200">
        <div className="flex-1">
          <p className="text-sm font-semibold text-slate-700">Download all documents as ZIP</p>
          <p className="text-xs text-slate-400 mt-0.5">Commercial Invoice + Packing List + Certificate of Origin</p>
        </div>
        <button
          onClick={() => setDownloaded(DOC_TYPES)}
          className="px-4 py-2 bg-navy-700 hover:bg-navy-800 text-white text-sm font-semibold rounded-xl flex items-center gap-2 transition-colors"
        >
          <IconDownload className="w-4 h-4" />
          Download All
        </button>
      </div>

      <button
        onClick={handleContinue}
        className="w-full py-4 bg-navy-700 hover:bg-navy-800 text-white font-bold rounded-2xl transition-all duration-200 shadow-md hover:shadow-lg flex items-center justify-center gap-2 text-base"
      >
        Continue to Catalog Builder
        <IconArrowRight className="w-5 h-5" />
      </button>
    </div>
  )
}
