'use client'

import { useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { Check, Pencil, X, AlertTriangle } from 'lucide-react'
import { cn, formatConfidence } from '@/lib/utils'
import { MonoValue } from '@/components/ui/MonoValue'
import { StatusBadge } from '@/components/ui/StatusBadge'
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

const SOURCE_CHIPS: Record<EvidenceSourceType, { label: string }> = {
  lab:        { label: 'Lab' },
  literature: { label: 'Literature' },
  guideline:  { label: 'Guideline' },
  vitals:     { label: 'Vitals' },
  history:    { label: 'History' },
  imaging:    { label: 'Imaging' },
}

const RANK_CONFIG = {
  1: {
    border: 'border-l-[var(--foreground)]',
    badge: 'bg-surface-tertiary text-secondary',
    label: 'Primary Dx',
  },
} as const

function getRankConfig(rank: number) {
  if (rank === 1) return RANK_CONFIG[1]
  return {
    border: '',
    badge: 'bg-surface-tertiary text-secondary',
    label: rank <= 3 ? (rank === 2 ? 'Secondary Dx' : 'Tertiary Dx') : `Rank #${rank}`,
  }
}

export interface ModifyPayload {
  reason?: OverrideReason
  modifiedDiagnosis?: string
  doctorNote?: string
}

export interface DiagnosisCardProps {
  diagnosis: DiagnosisCandidate
  onAccept?: () => void
  onModify?: (payload: ModifyPayload) => void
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
  const [modifiedName, setModifiedName] = useState('')
  const [reasoningNote, setReasoningNote] = useState('')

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
    if (overrideMode === 'reject') {
      onReject?.(reason)
    } else {
      onModify?.({
        reason,
        modifiedDiagnosis: modifiedName.trim() || diagnosis.diagnosisName,
        doctorNote: reasoningNote.trim() || undefined,
      })
    }
    handleOverrideCancel()
  }

  function handleOverrideCancel() {
    setOverrideMode('none')
    setSelectedReason(null)
    setOtherNote('')
    setModifiedName('')
    setReasoningNote('')
  }

  function openOverridePanel(mode: Exclude<OverrideMode, 'none'>) {
    if (overrideMode === mode) {
      handleOverrideCancel()
      return
    }
    setOverrideMode(mode)
    setSelectedReason(null)
    setOtherNote('')
    setModifiedName(mode === 'modify' ? diagnosis.diagnosisName : '')
    setReasoningNote('')
  }

  return (
    <article
      className={cn(
        'overflow-hidden rounded-xl border border-border-primary bg-background',
        diagnosis.rank === 1 && 'border-l-[3px] border-l-[var(--foreground)]',
        className
      )}
      aria-label={`Diagnosis rank ${diagnosis.rank}: ${diagnosis.diagnosisName}`}
    >
      {/* Header */}
      <div className="flex items-start justify-between gap-4 px-6 py-4">
        <div className="flex min-w-0 flex-1 items-start gap-3">
          <span
            className={cn(
              'inline-flex shrink-0 items-center rounded-full px-2 py-0.5 text-[11px] font-medium',
              rankCfg.badge
            )}
          >
            {rankCfg.label}
          </span>
          <div className="min-w-0">
            <h3 className="text-sm font-semibold leading-snug text-foreground">
              {diagnosis.diagnosisName}
            </h3>
            <div className="mt-1 flex flex-wrap items-center gap-2">
              <MonoValue size="xs" color="muted">
                {diagnosis.icdCode}
              </MonoValue>
              {diagnosis.agentAgreementScore > 0 && (
                <span className="rounded border border-border-secondary bg-background px-1.5 py-px text-[10px] text-tertiary">
                  <MonoValue size="xs" className="inline text-tertiary">
                    {diagnosis.agentAgreementScore}%
                  </MonoValue>
                  {' '}consensus
                </span>
              )}
            </div>
          </div>
        </div>

        {/* Confidence — dominant right-side element */}
        <div className="shrink-0 text-right">
          <span className="block font-mono text-[32px] font-bold leading-none tabular-nums text-foreground">
            {formatConfidence(confidencePct)}
          </span>
          <p className="mt-1 text-[10px] uppercase tracking-widest text-tertiary">
            confidence
          </p>
        </div>
      </div>

      {/* Doctor modification — shown once the diagnosis has been modified */}
      {diagnosis.doctorDecision === 'modified' && (
        <div className="border-t border-border-secondary border-l-[3px] border-l-warning px-6 py-3">
          <div className="flex flex-wrap items-center gap-2">
            <span className="inline-flex shrink-0 items-center rounded-full border border-warning/40 px-2 py-0.5 text-[10px] font-medium text-warning">
              Modified
            </span>
            <span className="text-sm font-semibold text-foreground">
              {diagnosis.modifiedDiagnosis ?? diagnosis.diagnosisName}
            </span>
          </div>
          {diagnosis.doctorNote && (
            <p className="mt-1.5 text-xs leading-snug text-secondary">{diagnosis.doctorNote}</p>
          )}
        </div>
      )}

      {/* Inline top evidence — single strongest source, always visible */}
      {topEvidence && (
        <div className="flex items-start gap-2 border-t border-border-secondary bg-background px-6 py-2.5">
          <span
            className="inline-flex shrink-0 items-center rounded-full bg-surface-tertiary px-2 py-0.5 text-[10px] font-medium text-secondary"
          >
            {SOURCE_CHIPS[topEvidence.sourceType]?.label ?? topEvidence.sourceType}
          </span>
          <p className="flex-1 min-w-0 truncate text-xs text-secondary">
            {topEvidence.excerpt}
          </p>
        </div>
      )}

      {/* Evidence grid: 3 columns */}
      <div className="grid grid-cols-3 divide-x divide-border-secondary border-y border-border-secondary">
        {/* Supporting evidence */}
        <div className="p-4">
          <p className="mb-2 text-[10px] font-bold uppercase tracking-widest text-tertiary">
            Supporting
          </p>
          {diagnosis.supportingEvidence.length === 0 ? (
            <p className="text-xs text-tertiary">None recorded</p>
          ) : (
            <ul className="space-y-1.5">
              {diagnosis.supportingEvidence.slice(0, 3).map((item) => (
                <li key={item.id} className="text-xs leading-snug text-secondary">
                  {item.excerpt}
                </li>
              ))}
            </ul>
          )}
        </div>

        {/* Contradicting factors */}
        <div className="p-4">
          <p className="mb-2 text-[10px] font-bold uppercase tracking-widest text-tertiary">
            Against
          </p>
          {diagnosis.contradictingFactors.length === 0 ? (
            <p className="text-xs text-tertiary">None recorded</p>
          ) : (
            <ul className="space-y-1.5">
              {diagnosis.contradictingFactors.slice(0, 3).map((factor, i) => (
                <li key={i} className="text-xs leading-snug text-secondary">
                  {factor}
                </li>
              ))}
            </ul>
          )}
        </div>

        {/* Recommended next steps */}
        <div className="p-4">
          <p className="mb-2 text-[10px] font-bold uppercase tracking-widest text-tertiary">
            Next Steps
          </p>
          {diagnosis.recommendedTests.length === 0 ? (
            <p className="text-xs text-tertiary">None listed</p>
          ) : (
            <div className="flex flex-wrap gap-1">
              {diagnosis.recommendedTests.map((test) => (
                <span
                  key={test}
                  className="rounded border border-border-secondary bg-background px-2 py-0.5 text-xs text-secondary"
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
        <div className="border-b border-border-secondary border-l-[3px] border-l-danger bg-background px-6 py-3">
          <div className="mb-2">
            <StatusBadge label="Drug warning" variant="danger" size="sm" dot />
          </div>
          <div className="space-y-1.5">
            {diagnosis.drugWarnings.map((warning) => (
              <div key={warning.id} className="flex gap-2 text-xs text-secondary">
                <AlertTriangle className="mt-0.5 h-3.5 w-3.5 shrink-0 text-tertiary" aria-hidden />
                <span>
                  <strong className="font-semibold text-foreground">{warning.drug1}</strong>
                  {' + '}
                  <strong className="font-semibold text-foreground">{warning.drug2}</strong>
                  {': '}
                  {warning.description}
                </span>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Decision actions */}
      <div className="flex items-center gap-2 px-6 py-3">
        <button
          type="button"
          onClick={onAccept}
          aria-label={`Accept diagnosis: ${diagnosis.diagnosisName}`}
          className="btn-primary btn-sm inline-flex items-center gap-1.5"
        >
          <Check className="h-3.5 w-3.5" aria-hidden />
          Accept
        </button>
        <button
          type="button"
          onClick={() => openOverridePanel('modify')}
          aria-label={`Modify diagnosis: ${diagnosis.diagnosisName}`}
          aria-expanded={overrideMode === 'modify'}
          className={cn(
            'btn-secondary btn-sm inline-flex items-center gap-1.5',
            overrideMode === 'modify' && 'border-foreground bg-foreground text-background hover:bg-foreground'
          )}
        >
          <Pencil className="h-3.5 w-3.5" aria-hidden />
          Modify
        </button>
        <button
          type="button"
          onClick={() => openOverridePanel('reject')}
          aria-label={`Reject diagnosis: ${diagnosis.diagnosisName}`}
          aria-expanded={overrideMode === 'reject'}
          className={cn(
            'btn-secondary btn-sm inline-flex items-center gap-1.5',
            overrideMode === 'reject' && 'border-foreground bg-foreground text-background hover:bg-foreground'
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
            <div className="border-t border-border-secondary bg-background px-6 py-4 space-y-3">
              <p className="text-xs font-semibold text-secondary">
                Why are you {overrideMode === 'reject' ? 'rejecting' : 'modifying'} this diagnosis?
              </p>
              {overrideMode === 'modify' && (
                <div className="space-y-3">
                  <div>
                    <label
                      className="app-label"
                      htmlFor={`modified-diagnosis-${diagnosis.id}`}
                    >
                      Modified diagnosis name
                    </label>
                    <input
                      id={`modified-diagnosis-${diagnosis.id}`}
                      type="text"
                      value={modifiedName}
                      onChange={(e) => setModifiedName(e.target.value)}
                      className="app-input"
                    />
                  </div>
                  <div>
                    <label
                      className="app-label"
                      htmlFor={`clinical-reasoning-${diagnosis.id}`}
                    >
                      Clinical reasoning
                    </label>
                    <textarea
                      id={`clinical-reasoning-${diagnosis.id}`}
                      rows={2}
                      placeholder="Document your clinical reasoning…"
                      value={reasoningNote}
                      onChange={(e) => setReasoningNote(e.target.value)}
                      className="app-textarea"
                    />
                  </div>
                </div>
              )}
              <fieldset className="space-y-2">
                <legend className="sr-only">Override reason</legend>
                {OVERRIDE_REASONS.map((r) => (
                  <label
                    key={r.code}
                    className="flex cursor-pointer items-center gap-2.5 rounded-md px-2 py-1.5 transition-colors hover:bg-surface-secondary"
                  >
                    <input
                      type="radio"
                      name={`override-reason-${diagnosis.id}`}
                      value={r.code}
                      checked={selectedReason === r.code}
                      onChange={() => setSelectedReason(r.code)}
                      className="accent-primary"
                    />
                    <span className="text-xs text-secondary">{r.label}</span>
                  </label>
                ))}
              </fieldset>
              {selectedReason === 'other' && (
                <textarea
                  rows={2}
                  placeholder="Describe your reason…"
                  value={otherNote}
                  onChange={(e) => setOtherNote(e.target.value)}
                  className="app-textarea"
                />
              )}
              <div className="flex gap-2 pt-1">
                <button
                  type="button"
                  disabled={!selectedReason}
                  onClick={handleOverrideConfirm}
                  className="btn-primary btn-sm disabled:opacity-40"
                >
                  Confirm {overrideMode === 'reject' ? 'Rejection' : 'Modification'}
                </button>
                <button
                  type="button"
                  onClick={handleOverrideCancel}
                  className="btn-secondary btn-sm"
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
