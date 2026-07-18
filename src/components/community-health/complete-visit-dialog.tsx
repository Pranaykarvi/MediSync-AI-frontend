'use client'

import { useState, useEffect } from 'react'
import { CheckCircle2, X } from 'lucide-react'
import { toast } from 'sonner'
import { useCompleteHomeVisit } from '@/hooks/useCommunityHealth'
import type { HomeVisit } from '@/lib/api/communityHealth'

interface CompleteVisitDialogProps {
  open: boolean
  onClose: () => void
  visit: HomeVisit | null
}

const EMPTY_VITALS = {
  bpSystolic: '',
  bpDiastolic: '',
  heartRate: '',
  temperature: '',
  spo2: '',
}

const VITALS_FIELDS = [
  ['bpSystolic', 'BP Systolic (mmHg)', '120'],
  ['bpDiastolic', 'BP Diastolic (mmHg)', '80'],
  ['heartRate', 'Heart Rate (bpm)', '72'],
  ['temperature', 'Temperature (°C)', '36.6'],
  ['spo2', 'SpO₂ (%)', '98'],
] as const

export function CompleteVisitDialog({ open, onClose, visit }: CompleteVisitDialogProps) {
  const completeVisit = useCompleteHomeVisit()

  const [vitals, setVitals] = useState(EMPTY_VITALS)
  const [notes, setNotes] = useState('')
  // null = follow the vitals inputs; true/false = manually toggled by the user
  const [vitalsRecordedOverride, setVitalsRecordedOverride] = useState<boolean | null>(null)

  // Reset form each time the dialog opens
  useEffect(() => {
    if (open) {
      setVitals(EMPTY_VITALS)
      setNotes('')
      setVitalsRecordedOverride(null)
    }
  }, [open])

  if (!open || !visit) return null

  const anyVitalsEntered = Object.values(vitals).some((v) => v.trim() !== '')
  const vitalsRecorded = vitalsRecordedOverride ?? anyVitalsEntered

  function toNumber(value: string): number | undefined {
    if (value.trim() === '') return undefined
    const n = Number(value)
    return Number.isFinite(n) ? n : undefined
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    if (!visit) return
    try {
      await completeVisit.mutateAsync({
        visitId: visit.id,
        payload: {
          vitals: {
            bpSystolic: toNumber(vitals.bpSystolic),
            bpDiastolic: toNumber(vitals.bpDiastolic),
            heartRate: toNumber(vitals.heartRate),
            temperature: toNumber(vitals.temperature),
            spo2: toNumber(vitals.spo2),
          },
          notes: notes.trim() || undefined,
          vitalsRecorded,
        },
      })
      toast.success('Visit completed')
      onClose()
    } catch {
      toast.error('Failed to complete visit')
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm">
      <div className="relative w-full max-w-md rounded-2xl border border-border-primary bg-background shadow-2xl">
        <div className="flex items-center justify-between border-b border-border-secondary px-5 py-4">
          <div className="flex items-center gap-2">
            <CheckCircle2 className="h-4 w-4 text-primary" aria-hidden />
            <h2 className="text-base font-semibold text-foreground">
              Complete Visit — {visit.patientName}
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-1.5 text-tertiary hover:bg-surface-secondary hover:text-foreground"
            aria-label="Close"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4 p-5">
          <div className="grid grid-cols-2 gap-3">
            {VITALS_FIELDS.map(([key, label, placeholder]) => (
              <div key={key}>
                <label className="app-label" htmlFor={`complete-visit-${key}`}>
                  {label}
                </label>
                <input
                  id={`complete-visit-${key}`}
                  type="number"
                  step={key === 'temperature' ? '0.1' : '1'}
                  placeholder={placeholder}
                  className="app-input"
                  value={vitals[key]}
                  onChange={(e) => setVitals((v) => ({ ...v, [key]: e.target.value }))}
                />
              </div>
            ))}
          </div>

          <div>
            <label className="app-label" htmlFor="complete-visit-notes">
              Notes
            </label>
            <textarea
              id="complete-visit-notes"
              className="app-input min-h-20 resize-y"
              placeholder="Visit observations, follow-up needs…"
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              rows={3}
            />
          </div>

          <label className="flex items-center gap-2 text-sm text-secondary">
            <input
              type="checkbox"
              checked={vitalsRecorded}
              onChange={(e) => setVitalsRecordedOverride(e.target.checked)}
              className="h-4 w-4 rounded border-border-primary accent-primary"
            />
            Vitals recorded
          </label>

          <div className="flex gap-3 pt-2">
            <button type="button" onClick={onClose} className="btn-secondary flex-1">
              Cancel
            </button>
            <button type="submit" className="btn-primary flex-1" disabled={completeVisit.isPending}>
              {completeVisit.isPending ? 'Completing…' : 'Mark Complete'}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}
