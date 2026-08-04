import React from 'react'
import { useApp } from '../context/AppContext'
import OverviewSection from '../components/dashboard/OverviewSection'
import ProductsSection from '../components/dashboard/ProductsSection'
import DocumentsSection from '../components/dashboard/DocumentsSection'
import MarketsSection from '../components/dashboard/MarketsSection'
import CatalogSection from '../components/dashboard/CatalogSection'
import InsightsSection from '../components/dashboard/InsightsSection'
import ProfileSection from '../components/dashboard/ProfileSection'
import CalculatorSection from '../components/dashboard/CalculatorSection'
import ComplianceSection from '../components/dashboard/ComplianceSection'
import BuyersSection from '../components/dashboard/BuyersSection'
import AISection from '../components/dashboard/AISection'

const SECTIONS = {
  overview:    OverviewSection,
  products:    ProductsSection,
  documents:   DocumentsSection,
  markets:     MarketsSection,
  catalog:     CatalogSection,
  insights:    InsightsSection,
  calculator:  CalculatorSection,
  compliance:  ComplianceSection,
  buyers:      BuyersSection,
  ai:          AISection,
  settings:    ProfileSection,
  profile:     ProfileSection,
}

export default function Dashboard() {
  const { activeSection } = useApp()
  const Section = SECTIONS[activeSection] || OverviewSection

  return (
    <div className="min-h-screen bg-slate-50 pt-16 lg:pl-64">
      <main className="p-4 sm:p-6 lg:p-8 max-w-6xl">
        <Section />
      </main>
    </div>
  )
}
