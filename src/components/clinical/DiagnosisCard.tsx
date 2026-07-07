'use client'

import { useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { Check, Pencil, X, AlertTriangle } from 'lucide-react'
import { cn, confidenceColorClass, formatConfidence } from '@/lib/utils'
import { MonoValue } from '@/components/ui/MonoValue'
import type { DiagnosisCandidate, EvidenceSourceType } from '@/types/case'

export type OverrideReasonCode =
  | 'missing_history'
  | 'lab_disagreement'
  | 'local_prevalence'
  | 'imaging_conflict'
  | 'clinical_mismatch'
  | 'other'

export interface OverrideReason {
  code: OverrideReasonCode
  note?: string
}

const OVERRIDE_REASONS: { code: OverrideReasonCode; label: string }[] = [
  { code: 'missing_history', label: 'Missing relevant history' },
  { code: 'lab_disagreement', label: 'Disagrees with lab correlation' },
  { code: 'local_prevalence', label: 'Local prevalence / epidemiology' },
  { code: 'imaging_conflict', label: 'Conflicting imaging findings' },
  { code: 'clinical_mismatch', label: "Clinical presentation doesn't match" },
  { code: 'other', label: 'Other' },
]

const SOURCE_CHIPS: Record<EvidenceSourceType, { label: string; color: string }> = {
  lab:        { label: 'Lab',        color: 'var(--agent-lab)' },
  literature: { label: 'Literature', color: 'var(--info)' },
  guideline:  { label: 'Guideline',  color: 'var(--accent)' },
  vitals:     { label: 'Vitals',     color: 'var(--agent-temporal)' },
  history:    { label: 'History',    color: 'var(--text-muted)' },
  imaging:    { label: 'Imaging',    color: 'var(--agent-imaging)' },
}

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
  onModify?: (reason?: OverrideReason) => void
  onReject?: (reason?: OverrideReason) => void
  className?: string
}

type OverrideMode = 'none' | 'reject' | 'modify'

export function DiagnosisCard({
  diagnosis,
  onAccept,
  onModify,
  onReject,
  className,
}: DiagnosisCardProps) {
  const [overrideMode, setOverrideMode] = useState<OverrideMode>('none')
  const [selectedReason, setSelectedReason] = useState<OverrideReasonCode | null>(null)
  const [otherNote, setOtherNote] = useState('')

  const confidencePct =
    diagnosis.confidence <= 1
      ? Math.round(diagnosis.confidence * 100)
      : Math.round(diagnosis.confidence)

  const rankCfg = getRankConfig(diagnosis.rank)

  const topEvidence = diagnosis.supportingEvidence[0]

  function handleOverrideConfirm() {
    if (!selectedReason) return
    const reason: OverrideReason = {
      code: selectedReason,
      note: selectedReason === 'other' ? otherNote || undefined : undefined,
    }
    if (overrideMode === 'reject') onReject?.(reason)
    else onModify?.(reason)
    setOverrideMode('none')
    setSelectedReason(null)
    setOtherNote('')
  }

  function handleOverrideCancel() {
    setOverrideMode('none')
    setSelectedReason(null)
    setOtherNote('')
  }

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

      {/* Inline top evidence — single strongest source, always visible */}
      {topEvidence && (
        <div className="flex items-start gap-2 border-t border-border-subtle bg-bg-surface px-5 py-2.5">
          <span
            className="inline-flex shrink-0 items-center rounded px-1.5 py-0.5 text-[10px] font-semibold"
            style={{
              color: SOURCE_CHIPS[topEvidence.sourceType]?.color ?? 'var(--text-muted)',
              background: `color-mix(in srgb, ${SOURCE_CHIPS[topEvidence.sourceType]?.color ?? 'var(--text-muted)'} 12%, transparent)`,
              border: `1px solid color-mix(in srgb, ${SOURCE_CHIPS[topEvidence.sourceType]?.color ?? 'var(--text-muted)'} 25%, transparent)`,
            }}
          >
            {SOURCE_CHIPS[topEvidence.sourceType]?.label ?? topEvidence.sourceType}
          </span>
          <p className="flex-1 min-w-0 truncate text-xs text-text-secondary">
            {topEvidence.excerpt}
          </p>
        </div>
      )}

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
          onClick={() => setOverrideMode((m) => m === 'modify' ? 'none' : 'modify')}
          aria-label={`Modify diagnosis: ${diagnosis.diagnosisName}`}
          aria-expanded={overrideMode === 'modify'}
          className={cn(
            'inline-flex h-8 items-center gap-1.5 rounded-md border px-3 text-xs font-semibold transition-colors duration-fast',
            overrideMode === 'modify'
              ? 'border-primary/40 bg-primary/20 text-primary'
              : 'border-primary/20 bg-primary-muted text-primary hover:bg-primary/20'
          )}
        >
          <Pencil className="h-3.5 w-3.5" aria-hidden />
          Modify
        </button>
        <button
          type="button"
          onClick={() => setOverrideMode((m) => m === 'reject' ? 'none' : 'reject')}
          aria-label={`Reject diagnosis: ${diagnosis.diagnosisName}`}
          aria-expanded={overrideMode === 'reject'}
          className={cn(
            'inline-flex h-8 items-center gap-1.5 rounded-md border px-3 text-xs font-semibold transition-colors duration-fast',
            overrideMode === 'reject'
              ? 'border-danger/40 bg-danger/20 text-danger'
              : 'border-danger/20 bg-danger/10 text-danger hover:bg-danger/20'
          )}
        >
          <X className="h-3.5 w-3.5" aria-hidden />
          Reject
        </button>
      </div>

      {/* Structured override reason picker */}
      <AnimatePresence initial={false}>
        {overrideMode !== 'none' && (
          <motion.div
            key="override-panel"
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.2, ease: 'easeInOut' }}
            className="overflow-hidden"
          >
            <div className="border-t border-border-subtle bg-bg-base px-5 py-4 space-y-3">
              <p className="text-xs font-semibold text-text-secondary">
                Why are you {overrideMode === 'reject' ? 'rejecting' : 'modifying'} this diagnosis?
              </p>
              <fieldset className="space-y-2">
                <legend className="sr-only">Override reason</legend>
                {OVERRIDE_REASONS.map((r) => (
                  <label
                    key={r.code}
                    className="flex cursor-pointer items-center gap-2.5 rounded-md px-2 py-1.5 transition-colors hover:bg-bg-elevated"
                  >
                    <input
                      type="radio"
                      name={`override-reason-${diagnosis.id}`}
                      value={r.code}
                      checked={selectedReason === r.code}
                      onChange={() => setSelectedReason(r.code)}
                      className="accent-primary"
                    />
                    <span className="text-xs text-text-secondary">{r.label}</span>
                  </label>
                ))}
              </fieldset>
              {selectedReason === 'other' && (
                <textarea
                  rows={2}
                  placeholder="Describe your reason…"
                  value={otherNote}
                  onChange={(e) => setOtherNote(e.target.value)}
                  className="w-full resize-none rounded-md border border-border-subtle bg-bg-elevated px-3 py-2 text-xs text-text-primary placeholder:text-text-muted focus:border-primary focus:outline-none"
                />
              )}
              <div className="flex gap-2 pt-1">
                <button
                  type="button"
                  disabled={!selectedReason}
                  onClick={handleOverrideConfirm}
                  className={cn(
                    'inline-flex h-8 items-center rounded-md px-3 text-xs font-semibold transition-colors',
                    overrideMode === 'reject'
                      ? 'border border-danger/30 bg-danger/10 text-danger hover:bg-danger/20 disabled:opacity-40'
                      : 'border border-primary/30 bg-primary-muted text-primary hover:bg-primary/20 disabled:opacity-40'
                  )}
                >
                  Confirm {overrideMode === 'reject' ? 'Rejection' : 'Modification'}
                </button>
                <button
                  type="button"
                  onClick={handleOverrideCancel}
                  className="inline-flex h-8 items-center rounded-md border border-border-subtle bg-transparent px-3 text-xs font-semibold text-text-muted hover:text-text-primary transition-colors"
                >
                  Cancel
                </button>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </article>
  )
}
