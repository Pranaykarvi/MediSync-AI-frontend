'use client'

import { AlertTriangle } from 'lucide-react'
import type { DrugWarning } from '@/types/case'

interface ForcedAckModalProps {
  open: boolean
  warnings: DrugWarning[]
  onAcknowledge: () => void
}

export function ForcedAckModal({ open, warnings, onAcknowledge }: ForcedAckModalProps) {
  if (!open || warnings.length === 0) return null

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/50"
      role="alertdialog"
      aria-modal="true"
      aria-labelledby="forced-ack-title"
      aria-describedby="forced-ack-desc"
    >
      <div className="mx-4 w-full max-w-sm rounded-xl border border-border-primary bg-background shadow-sm">
        <div className="flex items-center gap-3 border-b border-border-secondary px-6 py-4">
          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-danger/40 bg-background">
            <AlertTriangle className="h-4 w-4 text-danger" aria-hidden />
          </div>
          <div>
            <h2 id="forced-ack-title" className="font-display text-sm font-semibold text-foreground">
              Critical Drug Interaction{warnings.length > 1 ? 's' : ''} Detected
            </h2>
            <p id="forced-ack-desc" className="mt-0.5 text-xs text-secondary">
              Review and acknowledge before proceeding
            </p>
          </div>
        </div>

        <div className="space-y-3 px-6 py-4">
          {warnings.map((w) => (
            <div
              key={w.id}
              className="rounded-xl border border-danger/30 border-l-[3px] border-l-danger bg-background p-3"
            >
              <div className="flex flex-wrap items-baseline gap-1.5">
                <span className="text-sm font-semibold text-danger">{w.drug1}</span>
                <span className="text-xs text-tertiary">+</span>
                <span className="text-sm font-semibold text-danger">{w.drug2}</span>
              </div>
              <p className="mt-1.5 text-xs leading-relaxed text-secondary">{w.description}</p>
              {w.recommendation && (
                <p className="mt-1.5 rounded-lg border border-border-secondary bg-background px-2.5 py-1.5 text-xs text-tertiary">
                  <span className="font-semibold text-secondary">Recommended: </span>
                  {w.recommendation}
                </p>
              )}
            </div>
          ))}
        </div>

        <div className="border-t border-border-secondary px-6 py-4">
          <p className="mb-3 text-xs leading-relaxed text-tertiary">
            By acknowledging, you confirm you have reviewed this interaction and accept
            clinical responsibility for proceeding.
          </p>
          <button type="button" onClick={onAcknowledge} className="btn-danger w-full">
            I Acknowledge This Risk — Continue
          </button>
        </div>
      </div>
    </div>
  )
}
