import React from 'react'
import CostCalculator from '../wizard/CostCalculator'
import GovSchemes from '../wizard/GovSchemes'
import { useApp } from '../../context/AppContext'

export default function CalculatorSection() {
  const { products } = useApp()
  const readyProduct = products.find(p => p.status !== 'Draft') || products[0]
  const category = readyProduct?.category || 'Food Processing & Spices'

  return (
    <div className="space-y-6 animate-slide-up">
      <div>
        <h2 className="text-2xl font-extrabold text-navy-900">Cost Calculator</h2>
        <p className="text-slate-500 text-sm mt-0.5">Estimate the landed cost of your shipment for different Incoterms and destinations</p>
      </div>
      <CostCalculator defaultCategory={category} />
      <GovSchemes category={category} />
    </div>
  )
}
