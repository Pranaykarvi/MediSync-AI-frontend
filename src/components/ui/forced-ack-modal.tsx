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
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-sm"
      role="alertdialog"
      aria-modal="true"
      aria-labelledby="forced-ack-title"
      aria-describedby="forced-ack-desc"
    >
      <div className="mx-4 w-full max-w-md rounded-2xl border border-danger/40 bg-bg-surface shadow-[0_0_0_1px_var(--border-default),0_8px_40px_rgba(0,0,0,0.6)]">
        <div className="flex items-center gap-3 border-b border-danger/20 bg-danger/[0.06] px-6 py-4 rounded-t-2xl">
          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-danger/30 bg-danger/10">
            <AlertTriangle className="h-4.5 w-4.5 text-danger" aria-hidden />
          </div>
          <div>
            <h2 id="forced-ack-title" className="text-sm font-bold text-danger">
              Critical Drug Interaction{warnings.length > 1 ? 's' : ''} Detected
            </h2>
            <p id="forced-ack-desc" className="text-xs text-text-secondary mt-0.5">
              Review and acknowledge before proceeding
            </p>
          </div>
        </div>

        <div className="space-y-3 px-6 py-4">
          {warnings.map((w) => (
            <div key={w.id} className="rounded-lg border border-danger/20 bg-danger/[0.04] p-3">
              <div className="flex items-baseline gap-1.5 flex-wrap">
                <span className="text-sm font-semibold text-danger">{w.drug1}</span>
                <span className="text-xs text-text-muted">+</span>
                <span className="text-sm font-semibold text-danger">{w.drug2}</span>
              </div>
              <p className="mt-1.5 text-xs text-text-secondary leading-relaxed">{w.description}</p>
              {w.recommendation && (
                <p className="mt-1.5 rounded border border-border-subtle bg-bg-elevated px-2.5 py-1.5 text-xs text-text-muted">
                  <span className="font-semibold text-text-secondary">Recommended: </span>
                  {w.recommendation}
                </p>
              )}
            </div>
          ))}
        </div>

        <div className="border-t border-border-subtle px-6 py-4">
          <p className="mb-3 text-xs text-text-muted leading-relaxed">
            By acknowledging, you confirm you have reviewed this interaction and accept
            clinical responsibility for proceeding.
          </p>
          <button
            type="button"
            onClick={onAcknowledge}
            className="w-full rounded-xl border border-danger/30 bg-danger/10 py-2.5 text-sm font-bold text-danger transition-colors hover:bg-danger/20 active:bg-danger/30"
          >
            I Acknowledge This Risk — Continue
          </button>
        </div>
      </div>
    </div>
  )
}
