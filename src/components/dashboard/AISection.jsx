/**
 * AISection.jsx — Dashboard wrapper for the standalone AI HS Code tool.
 * Pre-fills from the most-recently-registered product if available.
 */
import React from 'react'
import { useApp } from '../../context/AppContext'
import HSCodeSuggestion from '../ai/HSCodeSuggestion'

export default function AISection() {
  const { products, updateProduct } = useApp()
  const latest = products[0] || null

  const handleAccepted = ({ hsCode, name }) => {
    if (latest && hsCode) {
      updateProduct(latest.id, { hsCode, status: 'In Progress', readiness: Math.max(latest.readiness || 0, 30) })
    }
  }

  return (
    <div className="space-y-2 animate-slide-up">
      {/* Pre-fill hint */}
      {latest && (
        <div className="bg-navy-50 border border-navy-100 rounded-xl px-4 py-3 text-xs text-navy-700 flex items-center gap-2">
          <span>💡</span>
          <span>
            Pre-filled with your latest product —{' '}
            <span className="font-semibold">{latest.name}</span>. Edit below if needed.
          </span>
        </div>
      )}

      <HSCodeSuggestion
        prefill={latest ? {
          name:        latest.name,
          description: latest.description,
          category:    latest.category,
          origin:      latest.origin,
        } : undefined}
        onAccepted={handleAccepted}
      />
    </div>
  )
}
