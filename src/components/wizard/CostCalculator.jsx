import React, { useState, useMemo } from 'react'
import { FREIGHT_RATES } from '../../data/mockData'

const INCOTERMS = [
  {
    id: 'FOB',
    label: 'FOB',
    full: 'Free On Board',
    desc: 'You deliver to the port. Buyer pays freight + insurance.',
    sellerPays: ['Product cost', 'Inland transport to port', 'Export customs clearance'],
    buyerPays: ['International freight', 'Insurance', 'Import duty & clearance'],
    color: 'border-navy-400 bg-navy-50',
    badge: 'bg-navy-100 text-navy-700',
  },
  {
    id: 'CIF',
    label: 'CIF',
    full: 'Cost, Insurance & Freight',
    desc: 'You pay freight & insurance to buyer\'s port.',
    sellerPays: ['Product cost', 'Inland transport', 'Export clearance', 'Freight', 'Insurance'],
    buyerPays: ['Import duty & clearance', 'Delivery from port'],
    color: 'border-saffron-400 bg-saffron-50',
    badge: 'bg-saffron-100 text-saffron-700',
  },
  {
    id: 'EXW',
    label: 'EXW',
    full: 'Ex Works',
    desc: 'Buyer collects from your premises. Lowest risk for you.',
    sellerPays: ['Product cost only'],
    buyerPays: ['Everything else — all freight, insurance, duties'],
    color: 'border-emerald-400 bg-emerald-50',
    badge: 'bg-emerald-100 text-emerald-700',
  },
]

const DESTINATIONS = ['UAE', 'USA', 'Germany', 'UK', 'Japan', 'Australia', 'France', 'Canada', 'Singapore', 'Other']
const USD_RATE = 83.5 // mock fixed rate

function fmt(val, currency) {
  if (currency === 'USD') return `$${(val / USD_RATE).toLocaleString('en-IN', { maximumFractionDigits: 0 })}`
  return `₹${Math.round(val).toLocaleString('en-IN')}`
}

export default function CostCalculator({ defaultCategory }) {
  const [unitPrice, setUnitPrice] = useState('2800')
  const [qty, setQty] = useState('500')
  const [destination, setDestination] = useState('UAE')
  const [incoterm, setIncoterm] = useState('FOB')
  const [currency, setCurrency] = useState('INR')
  const [calculated, setCalculated] = useState(false)

  const rates = FREIGHT_RATES[destination] || FREIGHT_RATES['Other']

  const result = useMemo(() => {
    const price = parseFloat(unitPrice.replace(/[^0-9.]/g, '')) || 0
    const quantity = parseFloat(qty.replace(/[^0-9.]/g, '')) || 0
    const productValue = price * quantity

    const freightRate = incoterm === 'EXW' ? 0 : incoterm === 'FOB' ? 0 : rates.freight
    const insuranceRate = incoterm === 'CIF' ? 0.008 : 0
    const dutyRate = rates.duty

    const inland = productValue * 0.02
    const freight = productValue * rates.freight
    const insurance = (productValue + freight) * insuranceRate
    const duty = (productValue + freight + insurance) * dutyRate

    // Seller-borne costs depend on incoterm
    const sellerFreight = incoterm === 'CIF' ? freight : 0
    const sellerInsurance = incoterm === 'CIF' ? insurance : 0

    const fobValue = productValue + inland
    const cifValue = fobValue + freight + insurance
    const landedCost = cifValue + duty + cifValue * 0.02 // +2% port handling

    return { productValue, inland, freight, insurance, duty, fobValue, cifValue, landedCost, sellerFreight, sellerInsurance }
  }, [unitPrice, qty, destination, incoterm, rates])

  const termInfo = INCOTERMS.find(t => t.id === incoterm)

  return (
    <div className="card space-y-6">
      <div className="flex items-center justify-between gap-2">
        <div>
          <h3 className="font-extrabold text-navy-900 text-lg">Export Cost Calculator</h3>
          <p className="text-xs text-slate-400 mt-0.5">Estimated landed cost breakdown — not a freight quote</p>
        </div>
        {/* Currency toggle */}
        <div className="flex gap-1 bg-slate-100 p-0.5 rounded-lg flex-shrink-0">
          {['INR', 'USD'].map(c => (
            <button
              key={c}
              onClick={() => setCurrency(c)}
              className={`px-3 py-1.5 rounded-md text-xs font-bold transition-all ${currency === c ? 'bg-white text-navy-700 shadow-sm' : 'text-slate-500'}`}
            >
              {c === 'INR' ? '₹ INR' : '$ USD'}
            </button>
          ))}
        </div>
      </div>

      {/* Inputs */}
      <div className="grid sm:grid-cols-3 gap-4">
        <div>
          <label className="form-label">Unit Price (₹)</label>
          <input
            className="form-input"
            placeholder="e.g. 2800"
            value={unitPrice}
            onChange={e => { setUnitPrice(e.target.value); setCalculated(false) }}
          />
        </div>
        <div>
          <label className="form-label">Quantity</label>
          <input
            className="form-input"
            placeholder="e.g. 500"
            value={qty}
            onChange={e => { setQty(e.target.value); setCalculated(false) }}
          />
        </div>
        <div>
          <label className="form-label">Destination Country</label>
          <select
            className="form-input"
            value={destination}
            onChange={e => { setDestination(e.target.value); setCalculated(false) }}
          >
            {DESTINATIONS.map(d => <option key={d}>{d}</option>)}
          </select>
        </div>
      </div>

      {/* Incoterm selector */}
      <div>
        <label className="form-label mb-2">Incoterm</label>
        <div className="grid grid-cols-3 gap-3">
          {INCOTERMS.map(t => (
            <button
              key={t.id}
              onClick={() => { setIncoterm(t.id); setCalculated(false) }}
              className={`border-2 rounded-xl p-3 text-left transition-all ${incoterm === t.id ? t.color : 'border-slate-200 hover:border-slate-300'}`}
            >
              <div className="flex items-center gap-1.5 mb-1">
                <span className={`text-xs font-extrabold px-2 py-0.5 rounded-lg ${incoterm === t.id ? t.badge : 'bg-slate-100 text-slate-500'}`}>
                  {t.label}
                </span>
              </div>
              <p className="text-xs font-semibold text-slate-700 leading-tight">{t.full}</p>
              <p className="text-xs text-slate-400 mt-0.5 leading-tight">{t.desc}</p>
            </button>
          ))}
        </div>
      </div>

      <button
        onClick={() => setCalculated(true)}
        className="w-full py-3 bg-navy-700 hover:bg-navy-800 text-white font-bold rounded-xl transition-colors flex items-center justify-center gap-2"
      >
        Calculate Estimated Cost
      </button>

      {/* Results */}
      {calculated && (
        <div className="space-y-4 animate-slide-up">
          <div className="border border-slate-200 rounded-xl overflow-hidden">
            <div className="bg-slate-50 px-4 py-2.5 flex items-center justify-between border-b border-slate-200">
              <p className="text-sm font-bold text-slate-700">Cost Breakdown ({incoterm} to {destination})</p>
              <span className={`text-xs font-bold px-2.5 py-1 rounded-full ${termInfo.badge}`}>{incoterm}</span>
            </div>
            <div className="divide-y divide-slate-100">
              {[
                { label: 'Product Value',         value: result.productValue,  sub: `${qty} units × ${fmt(parseFloat(unitPrice) || 0, 'INR')}`, always: true },
                { label: 'Inland Transport (est.)', value: result.inland,      sub: '~2% of product value', always: true },
                { label: 'FOB Value',              value: result.fobValue,     sub: 'At port of loading',   always: true, highlight: true },
                { label: 'International Freight',  value: result.freight,      sub: `~${(FREIGHT_RATES[destination]?.freight * 100 || 12)}% of FOB`, seller: incoterm === 'CIF', buyer: incoterm !== 'CIF' },
                { label: 'Insurance',              value: result.insurance,    sub: '~0.8% of CIF value',  seller: incoterm === 'CIF', buyer: incoterm !== 'CIF' },
                { label: 'CIF Value',              value: result.cifValue,     sub: 'At destination port', always: true, highlight: true },
                { label: `Import Customs Duty (${destination})`, value: result.duty, sub: `~${((FREIGHT_RATES[destination]?.duty || 0.08) * 100).toFixed(1)}% of CIF`, buyer: true },
                { label: 'Port Handling / Clearance', value: result.cifValue * 0.02, sub: '~2% estimated', buyer: true },
              ].map(row => (
                <div key={row.label} className={`flex items-center justify-between px-4 py-2.5 ${row.highlight ? 'bg-navy-50' : ''}`}>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2">
                      <p className={`text-sm ${row.highlight ? 'font-extrabold text-navy-800' : 'font-medium text-slate-700'}`}>{row.label}</p>
                      {row.seller && <span className="text-xs bg-saffron-100 text-saffron-700 px-1.5 py-0.5 rounded font-semibold">You pay</span>}
                      {row.buyer  && <span className="text-xs bg-blue-100 text-blue-600 px-1.5 py-0.5 rounded font-semibold">Buyer pays</span>}
                    </div>
                    {row.sub && <p className="text-xs text-slate-400 mt-0.5">{row.sub}</p>}
                  </div>
                  <p className={`text-sm font-bold flex-shrink-0 ml-4 ${row.highlight ? 'text-navy-800' : 'text-slate-800'}`}>
                    {fmt(row.value, currency)}
                  </p>
                </div>
              ))}

              {/* Total */}
              <div className="flex items-center justify-between px-4 py-3 bg-emerald-50 border-t-2 border-emerald-200">
                <div>
                  <p className="font-extrabold text-emerald-800">Total Landed Cost</p>
                  <p className="text-xs text-emerald-600 mt-0.5">Buyer's all-in cost at destination</p>
                </div>
                <p className="text-xl font-extrabold text-emerald-800">{fmt(result.landedCost, currency)}</p>
              </div>
            </div>
          </div>

          {/* Responsibility summary */}
          <div className="grid sm:grid-cols-2 gap-3">
            <div className="bg-saffron-50 border border-saffron-200 rounded-xl p-3">
              <p className="text-xs font-bold text-saffron-700 mb-2">📦 Your Responsibility ({incoterm})</p>
              <ul className="space-y-1">
                {termInfo.sellerPays.map(s => <li key={s} className="text-xs text-saffron-700 flex gap-1.5"><span>•</span>{s}</li>)}
              </ul>
            </div>
            <div className="bg-blue-50 border border-blue-200 rounded-xl p-3">
              <p className="text-xs font-bold text-blue-700 mb-2">🚢 Buyer's Responsibility</p>
              <ul className="space-y-1">
                {termInfo.buyerPays.map(s => <li key={s} className="text-xs text-blue-700 flex gap-1.5"><span>•</span>{s}</li>)}
              </ul>
            </div>
          </div>

          <p className="text-xs text-slate-400 text-center leading-relaxed">
            ⚠️ This is an illustrative estimate only. Actual freight, insurance, and duty rates vary. Always get a formal quote from your freight forwarder before pricing your shipment.
          </p>
        </div>
      )}
    </div>
  )
}
