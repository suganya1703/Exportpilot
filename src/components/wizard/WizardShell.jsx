import React from 'react'
import { useApp } from '../../context/AppContext'
import {
  IconPackage, IconCode, IconFileText, IconGlobe, IconBarChart, IconCheckCircle, IconArrowLeft
} from '../ui/Icons'

const STEPS = [
  { num: 1, label: 'Register',   icon: IconPackage },
  { num: 2, label: 'HS Code',    icon: IconCode },
  { num: 3, label: 'Documents',  icon: IconFileText },
  { num: 4, label: 'Catalog',    icon: IconGlobe },
  { num: 5, label: 'Markets',    icon: IconBarChart },
  { num: 6, label: 'Ready!',     icon: IconCheckCircle },
]

export default function WizardShell({ children }) {
  const { wizardStep, setWizardStep, setActivePage, currentProduct } = useApp()

  return (
    <div className="min-h-screen bg-slate-50 pt-16">
      {/* Progress header */}
      <div className="bg-white border-b border-slate-100 sticky top-16 z-20">
        <div className="max-w-3xl mx-auto px-4 py-4">
          {/* Back + Title */}
          <div className="flex items-center gap-3 mb-4">
            <button
              onClick={() => {
                if (wizardStep <= 1) setActivePage('dashboard')
                else setWizardStep(w => w - 1)
              }}
              className="p-1.5 rounded-lg text-slate-400 hover:text-slate-600 hover:bg-slate-100 transition-colors"
            >
              <IconArrowLeft className="w-4 h-4" />
            </button>
            <div>
              <h2 className="text-sm font-bold text-navy-800">
                {currentProduct ? currentProduct.name : 'New Export Product'}
              </h2>
              <p className="text-xs text-slate-400">Step {wizardStep} of 6</p>
            </div>
          </div>

          {/* Step indicators */}
          <div className="flex items-center gap-1">
            {STEPS.map((step, idx) => {
              const isCompleted = wizardStep > step.num
              const isCurrent = wizardStep === step.num
              return (
                <React.Fragment key={step.num}>
                  <button
                    onClick={() => isCompleted && setWizardStep(step.num)}
                    disabled={!isCompleted}
                    className={`flex items-center gap-1.5 px-2 py-1.5 rounded-lg text-xs font-semibold transition-all duration-200 ${
                      isCurrent
                        ? 'bg-navy-700 text-white'
                        : isCompleted
                        ? 'bg-emerald-100 text-emerald-700 cursor-pointer hover:bg-emerald-200'
                        : 'bg-slate-100 text-slate-400 cursor-default'
                    }`}
                  >
                    {isCompleted
                      ? <span className="text-emerald-600">✓</span>
                      : <step.icon className="w-3 h-3" />
                    }
                    <span className="hidden sm:inline">{step.label}</span>
                    <span className="sm:hidden">{step.num}</span>
                  </button>
                  {idx < STEPS.length - 1 && (
                    <div className={`flex-1 h-0.5 ${wizardStep > step.num ? 'bg-emerald-300' : 'bg-slate-200'}`} />
                  )}
                </React.Fragment>
              )
            })}
          </div>
        </div>
      </div>

      {/* Step content */}
      <div className="max-w-3xl mx-auto px-4 py-8 animate-slide-up">
        {children}
      </div>
    </div>
  )
}
