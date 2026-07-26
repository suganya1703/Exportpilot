import React from 'react'
import { useApp } from '../context/AppContext'
import {
  IconPackage, IconCode, IconFileText, IconGlobe, IconBarChart,
  IconCheckCircle, IconArrowRight, IconZap, IconShield, IconStar, IconTrendingUp
} from '../components/ui/Icons'

const STEPS = [
  { icon: IconPackage,    label: 'Register Product',         color: 'bg-navy-100 text-navy-700',     num: 1 },
  { icon: IconCode,       label: 'AI Suggests HS Code',      color: 'bg-saffron-100 text-saffron-700', num: 2 },
  { icon: IconFileText,   label: 'Auto-Generate Documents',  color: 'bg-purple-100 text-purple-700', num: 3 },
  { icon: IconGlobe,      label: 'Multilingual Catalog',     color: 'bg-cyan-100 text-cyan-700',     num: 4 },
  { icon: IconBarChart,   label: 'Market Recommendation',    color: 'bg-rose-100 text-rose-700',     num: 5 },
  { icon: IconCheckCircle,label: 'Export Ready',             color: 'bg-emerald-100 text-emerald-700', num: 6 },
]

const TESTIMONIALS = [
  { name: 'Priya Selvam', role: 'Handloom Weaver, Tamil Nadu', text: 'ExportPilot got my sarees export-ready in one afternoon. The HS code alone used to take me 2 weeks and a consultant fee!', rating: 5 },
  { name: 'Rajan Nair', role: 'Organic Spice Farmer, Kerala', text: 'The multilingual catalog helped me land my first buyer in Japan. I had zero experience in exports before this.', rating: 5 },
  { name: 'Meena Patel', role: 'FPO Head, Gujarat', text: 'Managing 40 farmers\' produce for export was impossible alone. ExportPilot made it feel like having a full export team.', rating: 5 },
]

const STATS = [
  { label: 'MSMEs Onboarded', value: '12,400+' },
  { label: 'Products Export-Ready', value: '38,000+' },
  { label: 'Documents Generated', value: '1.2L+' },
  { label: 'Markets Identified', value: '47 Countries' },
]

export default function Landing() {
  const { setActivePage, setWizardStep } = useApp()

  const handleStart = () => {
    setWizardStep(1)
    setActivePage('wizard')
  }

  return (
    <div className="min-h-screen bg-white">
      {/* ── Hero ── */}
      <section className="bg-gradient-to-b from-orange-50 via-amber-50 to-white pt-28 pb-20 px-4 relative overflow-hidden">
        {/* Decorative blobs */}
        <div className="absolute -top-20 -right-20 w-96 h-96 rounded-full bg-saffron-400/15 blur-3xl pointer-events-none" />
        <div className="absolute -bottom-20 -left-20 w-80 h-80 rounded-full bg-navy-400/10 blur-3xl pointer-events-none" />

        <div className="max-w-4xl mx-auto text-center relative">
          {/* Pill */}
          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-white border border-saffron-200 text-saffron-700 text-sm font-medium mb-6 shadow-sm">
            <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
            Powered by AI · Built for Bharat
          </div>

          <h1 className="text-4xl sm:text-5xl lg:text-6xl font-extrabold text-navy-900 leading-tight mb-6">
            Your AI Co-Pilot for{' '}
            <span className="text-saffron-600">Global Trade</span>
          </h1>

          <p className="text-lg sm:text-xl text-slate-600 max-w-2xl mx-auto mb-8 leading-relaxed">
            Turn any Indian product into an export-ready listing in minutes — not months.
            From HS codes to multilingual catalogs, ExportPilot AI handles every step so you can focus on growing your business.
          </p>

          <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
            <button
              onClick={handleStart}
              className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-8 py-4 bg-saffron-500 hover:bg-saffron-400 text-white font-bold text-lg rounded-2xl transition-all duration-200 shadow-lg hover:shadow-xl active:scale-95"
            >
              <IconZap className="w-5 h-5" />
              Start Your Export Journey
              <IconArrowRight className="w-5 h-5" />
            </button>
            <button
              onClick={() => setActivePage('dashboard')}
              className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-8 py-4 bg-white hover:bg-navy-50 text-navy-700 font-semibold text-lg rounded-2xl border border-navy-200 transition-all duration-200"
            >
              View Dashboard
            </button>
          </div>

          {/* Trust badges */}
          <div className="flex flex-wrap items-center justify-center gap-4 mt-10">
            {['APEDA Partner', 'DGFT Compliant', 'Make in India', 'ISO 27001 Secured'].map(badge => (
              <div key={badge} className="flex items-center gap-1.5 text-slate-500 text-xs">
                <IconShield className="w-3.5 h-3.5 text-emerald-500" />
                {badge}
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── Stats Bar ── */}
      <section className="bg-navy-900 py-8 px-4">
        <div className="max-w-5xl mx-auto grid grid-cols-2 lg:grid-cols-4 gap-6">
          {STATS.map(s => (
            <div key={s.label} className="text-center">
              <p className="text-2xl sm:text-3xl font-extrabold text-saffron-400">{s.value}</p>
              <p className="text-slate-400 text-sm mt-1">{s.label}</p>
            </div>
          ))}
        </div>
      </section>

      {/* ── 6-Step Process ── */}
      <section className="py-20 px-4 bg-slate-50">
        <div className="max-w-5xl mx-auto">
          <div className="text-center mb-12">
            <h2 className="text-3xl font-extrabold text-navy-900 mb-3">How ExportPilot AI Works</h2>
            <p className="text-slate-500 text-lg max-w-xl mx-auto">Six guided steps from product registration to export-ready — no export knowledge required.</p>
          </div>

          {/* Steps grid */}
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
            {STEPS.map((step, idx) => (
              <div key={step.num} className="relative flex flex-col items-center text-center group">
                {/* Connector line */}
                {idx < STEPS.length - 1 && (
                  <div className="hidden lg:block absolute top-8 left-[calc(50%+2rem)] w-[calc(100%-1rem)] h-0.5 bg-slate-200 z-0" />
                )}

                <div className={`w-16 h-16 rounded-2xl ${step.color} flex items-center justify-center mb-3 shadow-sm group-hover:scale-110 transition-transform duration-200 relative z-10`}>
                  <step.icon className="w-7 h-7" />
                </div>

                <div className="w-5 h-5 rounded-full bg-navy-700 text-white text-xs font-bold flex items-center justify-center mb-2">
                  {step.num}
                </div>

                <p className="text-xs sm:text-sm font-semibold text-slate-700 leading-tight">{step.label}</p>
              </div>
            ))}
          </div>

          <div className="text-center mt-10">
            <button
              onClick={handleStart}
              className="inline-flex items-center gap-2 px-8 py-3.5 bg-navy-700 hover:bg-navy-800 text-white font-bold rounded-2xl transition-all duration-200 shadow-md hover:shadow-lg"
            >
              Get Started — It's Free
              <IconArrowRight className="w-5 h-5" />
            </button>
          </div>
        </div>
      </section>

      {/* ── Feature Cards ── */}
      <section className="py-20 px-4 bg-white">
        <div className="max-w-5xl mx-auto">
          <div className="text-center mb-12">
            <h2 className="text-3xl font-extrabold text-navy-900 mb-3">Everything You Need to Export</h2>
            <p className="text-slate-500 text-lg">Designed specifically for Indian MSMEs, artisans, FPOs, and first-time exporters.</p>
          </div>

          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {[
              {
                icon: IconCode,
                title: 'AI HS Code Classifier',
                desc: 'Our AI analyzes your product and suggests the correct HS/ITC code with 90%+ accuracy, saving hours of manual lookup.',
                color: 'text-saffron-600 bg-saffron-50',
              },
              {
                icon: IconFileText,
                title: 'Instant Export Documents',
                desc: 'Auto-generate commercial invoices, packing lists, and certificates of origin with one click — fully compliant with DGFT norms.',
                color: 'text-navy-600 bg-navy-50',
              },
              {
                icon: IconGlobe,
                title: 'Multilingual Catalogs',
                desc: 'Showcase your products to global buyers in Arabic, French, Spanish, German, and more — no translation agency needed.',
                color: 'text-cyan-600 bg-cyan-50',
              },
              {
                icon: IconBarChart,
                title: 'Smart Market Matching',
                desc: 'AI recommends the best export markets for your specific product, backed by real trade data and demand forecasts.',
                color: 'text-rose-600 bg-rose-50',
              },
              {
                icon: IconTrendingUp,
                title: 'Readiness Score',
                desc: 'Track your export readiness with a live score — know exactly what\'s done and what\'s next on your export checklist.',
                color: 'text-emerald-600 bg-emerald-50',
              },
              {
                icon: IconShield,
                title: 'Compliance Guard',
                desc: 'Stay compliant with FSSAI, APEDA, BIS, and international import regulations without reading thousands of pages.',
                color: 'text-purple-600 bg-purple-50',
              },
            ].map(f => (
              <div key={f.title} className="card hover:shadow-card-hover transition-all duration-300 group">
                <div className={`w-12 h-12 rounded-xl ${f.color} flex items-center justify-center mb-4 group-hover:scale-110 transition-transform`}>
                  <f.icon className="w-6 h-6" />
                </div>
                <h3 className="font-bold text-slate-800 mb-2">{f.title}</h3>
                <p className="text-slate-500 text-sm leading-relaxed">{f.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── Testimonials ── */}
      <section className="py-20 px-4 bg-slate-50">
        <div className="max-w-5xl mx-auto">
          <div className="text-center mb-12">
            <h2 className="text-3xl font-extrabold text-navy-900 mb-3">Trusted by Indian Sellers</h2>
            <p className="text-slate-500 text-lg">Real stories from MSMEs, artisans, and FPOs who went global with ExportPilot AI.</p>
          </div>

          <div className="grid sm:grid-cols-3 gap-6">
            {TESTIMONIALS.map(t => (
              <div key={t.name} className="card">
                <div className="flex gap-0.5 mb-3">
                  {Array.from({ length: t.rating }).map((_, i) => (
                    <IconStar key={i} className="w-4 h-4 text-saffron-400" />
                  ))}
                </div>
                <p className="text-slate-600 text-sm leading-relaxed mb-4">"{t.text}"</p>
                <div className="flex items-center gap-3">
                  <div className="w-9 h-9 rounded-full bg-gradient-to-br from-navy-400 to-indigo-500 flex items-center justify-center text-white text-sm font-bold">
                    {t.name[0]}
                  </div>
                  <div>
                    <p className="text-sm font-semibold text-slate-800">{t.name}</p>
                    <p className="text-xs text-slate-500">{t.role}</p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── Final CTA ── */}
      <section className="py-20 px-4 bg-gradient-to-b from-amber-50 to-orange-100">
        <div className="max-w-2xl mx-auto text-center">
          <h2 className="text-3xl sm:text-4xl font-extrabold text-navy-900 mb-4">
            Ready to Take Your Products Global?
          </h2>
          <p className="text-slate-600 text-lg mb-8">
            Join 12,400+ Indian exporters already using ExportPilot AI. Start for free — no credit card required.
          </p>
          <button
            onClick={handleStart}
            className="inline-flex items-center gap-2 px-10 py-4 bg-saffron-500 hover:bg-saffron-400 text-white font-bold text-lg rounded-2xl transition-all shadow-lg hover:shadow-xl active:scale-95"
          >
            <IconZap className="w-5 h-5" />
            Start Your Export Journey
          </button>
        </div>
      </section>

      {/* ── Footer ── */}
      <footer className="bg-navy-950 text-slate-500 py-8 px-4">
        <div className="max-w-5xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-2 text-white font-bold">
            <IconZap className="w-4 h-4 text-saffron-400" />
            ExportPilot AI
          </div>
          <p className="text-xs text-center">
            © 2024 ExportPilot AI · Empowering Indian MSMEs, FPOs & Artisans · 🇮🇳 Made in India
          </p>
          <div className="flex gap-4 text-xs">
            <span className="hover:text-white cursor-pointer transition-colors">Privacy</span>
            <span className="hover:text-white cursor-pointer transition-colors">Terms</span>
            <span className="hover:text-white cursor-pointer transition-colors">Support</span>
          </div>
        </div>
      </footer>
    </div>
  )
}