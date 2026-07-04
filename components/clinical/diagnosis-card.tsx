'use client'

import { Check, Pencil, X, AlertTriangle } from 'lucide-react'
import { cn } from '@/lib/utils/cn'
import { MonoValue } from '@/components/ui/mono-value'
import type { DiagnosisCandidate } from '@/types/case'

interface DiagnosisCardProps {
  diagnosis: DiagnosisCandidate
  onAccept?: () => void
  onModify?: () => void
  onReject?: () => void
  className?: string
}

function confidenceColor(value: number): string {
  if (value >= 80) return 'var(--color-success)'
  if (value >= 60) return 'var(--color-warning)'
  return 'var(--color-danger)'
}

export function DiagnosisCard({
  diagnosis,
  onAccept,
  onModify,
  onReject,
  className,
}: DiagnosisCardProps) {
  const conf = Math.round(diagnosis.confidence * (diagnosis.confidence <= 1 ? 100 : 1))

  return (
    <article
      className={cn(
        'rounded-card border border-border bg-bg-elevated p-4',
        className
      )}
      aria-label={`Diagnosis rank ${diagnosis.rank}: ${diagnosis.diagnosisName}`}
    >
      <div className="flex items-start justify-between gap-4">
        <div className="flex items-start gap-3 min-w-0">
          <span
            className="flex h-8 w-8 shrink-0 items-center justify-center rounded-compact bg-primary-glow text-primary font-semibold text-sm"
            aria-hidden
          >
            {diagnosis.rank}
          </span>
          <div className="min-w-0">
            <h3 className="text-base font-medium text-text-primary truncate">
              {diagnosis.diagnosisName}
            </h3>
            <MonoValue size="xs" className="text-text-secondary">
              {diagnosis.icdCode}
            </MonoValue>
          </div>
        </div>
        <MonoValue
          size="2xl"
          className="font-semibold shrink-0"
          style={{ color: confidenceColor(conf) }}
        >
          {conf}%
        </MonoValue>
      </div>

      {diagnosis.supportingEvidence.length > 0 && (
        <div className="mt-3">
          <p className="text-xs text-text-muted mb-1">Supporting evidence</p>
          <ul className="space-y-1">
            {diagnosis.supportingEvidence.slice(0, 3).map((item, i) => (
              <li key={i} className="text-sm text-text-secondary flex gap-2">
                <span className="text-success shrink-0" aria-hidden>•</span>
                <span>{item.excerpt}</span>
              </li>
            ))}
          </ul>
        </div>
      )}

      {diagnosis.contradictingFactors.length > 0 && (
        <div className="mt-3">
          <p className="text-xs text-text-muted mb-1">Contradicting factors</p>
          <ul className="space-y-1">
            {diagnosis.contradictingFactors.map((factor, i) => (
              <li key={i} className="text-sm text-text-secondary flex gap-2">
                <span className="text-warning shrink-0" aria-hidden>•</span>
                <span>{factor}</span>
              </li>
            ))}
          </ul>
        </div>
      )}

      {diagnosis.drugWarnings.length > 0 && (
        <div className="mt-3 rounded-compact border border-danger/30 bg-danger-muted p-2.5">
          {diagnosis.drugWarnings.map((w, i) => (
            <div key={i} className="flex gap-2 text-sm text-danger">
              <AlertTriangle className="h-4 w-4 shrink-0 mt-0.5" aria-hidden />
              <span>
                {w.drug1} + {w.drug2}: {w.description}
              </span>
            </div>
          ))}
        </div>
      )}

      {diagnosis.recommendedTests.length > 0 && (
        <div className="mt-3">
          <p className="text-xs text-text-muted mb-1">Recommended tests</p>
          <div className="flex flex-wrap gap-1.5">
            {diagnosis.recommendedTests.map((test) => (
              <span
                key={test}
                className="rounded-compact border border-border bg-bg-surface px-2 py-0.5 text-xs text-text-secondary"
              >
                {test}
              </span>
            ))}
          </div>
        </div>
      )}

      <div className="mt-4 flex flex-wrap gap-2">
        <button
          type="button"
          onClick={onAccept}
          aria-label={`Accept ${diagnosis.diagnosisName}`}
          className="inline-flex items-center gap-1.5 rounded-compact bg-success/15 px-3 py-1.5 text-sm text-success hover:bg-success/25 transition-colors"
        >
          <Check className="h-3.5 w-3.5" aria-hidden />
          Accept
        </button>
        <button
          type="button"
          onClick={onModify}
          aria-label={`Modify ${diagnosis.diagnosisName}`}
          className="inline-flex items-center gap-1.5 rounded-compact bg-primary-glow px-3 py-1.5 text-sm text-primary hover:bg-primary/20 transition-colors"
        >
          <Pencil className="h-3.5 w-3.5" aria-hidden />
          Modify
        </button>
        <button
          type="button"
          onClick={onReject}
          aria-label={`Reject ${diagnosis.diagnosisName}`}
          className="inline-flex items-center gap-1.5 rounded-compact bg-danger-muted px-3 py-1.5 text-sm text-danger hover:bg-danger/20 transition-colors"
        >
          <X className="h-3.5 w-3.5" aria-hidden />
          Reject
        </button>
      </div>
    </article>
  )
}
