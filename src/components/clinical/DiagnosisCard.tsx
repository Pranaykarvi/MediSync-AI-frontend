'use client'

import { Check, Pencil, X, AlertTriangle } from 'lucide-react'
import { cn, confidenceColorClass, formatConfidence } from '@/lib/utils'
import { MonoValue } from '@/components/ui/MonoValue'
import type { DiagnosisCandidate } from '@/types/case'

const RANK_CONFIG = {
  1: {
    strip: 'bg-success',
    badge: 'bg-success/10 border-success/30 text-success',
    label: 'Primary Dx',
  },
  2: {
    strip: 'bg-primary',
    badge: 'bg-primary-muted border-primary/30 text-primary',
    label: 'Secondary Dx',
  },
  3: {
    strip: 'bg-warning',
    badge: 'bg-warning/10 border-warning/30 text-warning',
    label: 'Tertiary Dx',
  },
} as const

function getRankConfig(rank: number) {
  if (rank === 1) return RANK_CONFIG[1]
  if (rank === 2) return RANK_CONFIG[2]
  if (rank === 3) return RANK_CONFIG[3]
  return {
    strip: 'bg-border-subtle',
    badge: 'bg-bg-elevated border-border-subtle text-text-muted',
    label: `Rank #${rank}`,
  }
}

export interface DiagnosisCardProps {
  diagnosis: DiagnosisCandidate
  onAccept?: () => void
  onModify?: () => void
  onReject?: () => void
  className?: string
}

export function DiagnosisCard({
  diagnosis,
  onAccept,
  onModify,
  onReject,
  className,
}: DiagnosisCardProps) {
  const confidencePct =
    diagnosis.confidence <= 1
      ? Math.round(diagnosis.confidence * 100)
      : Math.round(diagnosis.confidence)

  const rankCfg = getRankConfig(diagnosis.rank)

  return (
    <article
      className={cn(
        'overflow-hidden rounded-xl border border-border-subtle bg-bg-elevated shadow-card',
        className
      )}
      aria-label={`Diagnosis rank ${diagnosis.rank}: ${diagnosis.diagnosisName}`}
    >
      {/* Rank-colored top strip */}
      <div className={cn('h-1.5 w-full', rankCfg.strip)} aria-hidden />

      {/* Header */}
      <div className="flex items-start justify-between gap-4 px-5 py-4">
        <div className="flex min-w-0 flex-1 items-start gap-3">
          <span
            className={cn(
              'inline-flex shrink-0 items-center rounded-md border px-2 py-0.5 text-[11px] font-bold uppercase tracking-wider',
              rankCfg.badge
            )}
          >
            {rankCfg.label}
          </span>
          <div className="min-w-0">
            <h3 className="text-sm font-semibold leading-snug text-text-primary">
              {diagnosis.diagnosisName}
            </h3>
            <div className="mt-1 flex flex-wrap items-center gap-2">
              <MonoValue size="xs" color="muted">
                {diagnosis.icdCode}
              </MonoValue>
              {diagnosis.agentAgreementScore > 0 && (
                <span className="rounded border border-border-subtle bg-bg-surface px-1.5 py-px font-mono text-[10px] text-text-muted">
                  {diagnosis.agentAgreementScore}% consensus
                </span>
              )}
            </div>
          </div>
        </div>

        {/* Confidence — dominant right-side element */}
        <div className="shrink-0 text-right">
          <span
            className={cn(
              'block font-mono text-[32px] font-bold leading-none tabular-nums',
              confidenceColorClass(confidencePct)
            )}
          >
            {formatConfidence(confidencePct)}
          </span>
          <p className="mt-1 text-[10px] uppercase tracking-widest text-text-muted">
            confidence
          </p>
        </div>
      </div>

      {/* Evidence grid: 3 columns */}
      <div className="grid grid-cols-3 divide-x divide-border-subtle border-y border-border-subtle">
        {/* Supporting evidence */}
        <div className="p-4">
          <p className="mb-2 text-[10px] font-bold uppercase tracking-widest text-success/80">
            Supporting
          </p>
          {diagnosis.supportingEvidence.length === 0 ? (
            <p className="text-xs text-text-disabled">None recorded</p>
          ) : (
            <ul className="space-y-1.5">
              {diagnosis.supportingEvidence.slice(0, 3).map((item) => (
                <li key={item.id} className="text-xs leading-snug text-text-secondary">
                  {item.excerpt}
                </li>
              ))}
            </ul>
          )}
        </div>

        {/* Contradicting factors */}
        <div className="p-4">
          <p className="mb-2 text-[10px] font-bold uppercase tracking-widest text-warning/80">
            Against
          </p>
          {diagnosis.contradictingFactors.length === 0 ? (
            <p className="text-xs text-text-disabled">None recorded</p>
          ) : (
            <ul className="space-y-1.5">
              {diagnosis.contradictingFactors.slice(0, 3).map((factor, i) => (
                <li key={i} className="text-xs leading-snug text-text-secondary">
                  {factor}
                </li>
              ))}
            </ul>
          )}
        </div>

        {/* Recommended next steps */}
        <div className="p-4">
          <p className="mb-2 text-[10px] font-bold uppercase tracking-widest text-text-muted">
            Next Steps
          </p>
          {diagnosis.recommendedTests.length === 0 ? (
            <p className="text-xs text-text-disabled">None listed</p>
          ) : (
            <div className="flex flex-wrap gap-1">
              {diagnosis.recommendedTests.map((test) => (
                <span
                  key={test}
                  className="rounded border border-border-subtle bg-bg-surface px-2 py-0.5 text-xs text-text-secondary"
                >
                  {test}
                </span>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Drug warnings */}
      {diagnosis.drugWarnings.length > 0 && (
        <div className="border-b border-danger/20 bg-danger/[0.04] px-5 py-3">
          <div className="space-y-1.5">
            {diagnosis.drugWarnings.map((warning) => (
              <div key={warning.id} className="flex gap-2 text-xs text-danger">
                <AlertTriangle className="mt-0.5 h-3.5 w-3.5 shrink-0" aria-hidden />
                <span>
                  <strong className="font-semibold">{warning.drug1}</strong>
                  {' + '}
                  <strong className="font-semibold">{warning.drug2}</strong>
                  {': '}
                  {warning.description}
                </span>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Decision actions */}
      <div className="flex items-center gap-2 px-5 py-3">
        <button
          type="button"
          onClick={onAccept}
          aria-label={`Accept diagnosis: ${diagnosis.diagnosisName}`}
          className="inline-flex h-8 items-center gap-1.5 rounded-md border border-success/20 bg-success/10 px-3 text-xs font-semibold text-success transition-colors duration-fast hover:bg-success/20"
        >
          <Check className="h-3.5 w-3.5" aria-hidden />
          Accept
        </button>
        <button
          type="button"
          onClick={onModify}
          aria-label={`Modify diagnosis: ${diagnosis.diagnosisName}`}
          className="inline-flex h-8 items-center gap-1.5 rounded-md border border-primary/20 bg-primary-muted px-3 text-xs font-semibold text-primary transition-colors duration-fast hover:bg-primary/20"
        >
          <Pencil className="h-3.5 w-3.5" aria-hidden />
          Modify
        </button>
        <button
          type="button"
          onClick={onReject}
          aria-label={`Reject diagnosis: ${diagnosis.diagnosisName}`}
          className="inline-flex h-8 items-center gap-1.5 rounded-md border border-danger/20 bg-danger/10 px-3 text-xs font-semibold text-danger transition-colors duration-fast hover:bg-danger/20"
        >
          <X className="h-3.5 w-3.5" aria-hidden />
          Reject
        </button>
      </div>
    </article>
  )
}
