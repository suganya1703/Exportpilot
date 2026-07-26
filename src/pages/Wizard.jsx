import React from 'react'
import { useApp } from '../context/AppContext'
import WizardShell from '../components/wizard/WizardShell'
import Step1Register from '../components/wizard/Step1Register'
import Step2HSCode from '../components/wizard/Step2HSCode'
import Step3Documents from '../components/wizard/Step3Documents'
import Step4Catalog from '../components/wizard/Step4Catalog'
import Step5Markets from '../components/wizard/Step5Markets'
import Step6Ready from '../components/wizard/Step6Ready'

const STEP_COMPONENTS = {
  1: Step1Register,
  2: Step2HSCode,
  3: Step3Documents,
  4: Step4Catalog,
  5: Step5Markets,
  6: Step6Ready,
}

export default function Wizard() {
  const { wizardStep } = useApp()
  const StepComponent = STEP_COMPONENTS[wizardStep] || Step1Register

  return (
    <div className="min-h-screen bg-slate-50 lg:pl-64">
      <WizardShell>
        <StepComponent />
      </WizardShell>
    </div>
  )
}
