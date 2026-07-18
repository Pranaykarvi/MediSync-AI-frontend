'use client'

import { useState, useEffect } from 'react'
import { X, Activity } from 'lucide-react'
import { useMutation, useQueryClient } from '@tanstack/react-query'
import { toast } from 'sonner'
import { MonoValue } from '@/components/ui/MonoValue'
import { addCaseVitals } from '@/lib/api/cases'
import type { Vitals } from '@/types/case'

interface VitalsFormState {
  bpSystolic: string
  bpDiastolic: string
  heartRate: string
  respiratoryRate: string
  temperature: string
  spo2: string
  weight: string
  height: string
}

const VITAL_FIELDS: [keyof VitalsFormState, string, string][] = [
  ['bpSystolic', 'BP Systolic', 'mmHg'],
  ['bpDiastolic', 'BP Diastolic', 'mmHg'],
  ['heartRate', 'Heart Rate', 'bpm'],
  ['respiratoryRate', 'Respiratory Rate', '/min'],
  ['temperature', 'Temperature', '°C'],
  ['spo2', 'SpO₂', '%'],
  ['weight', 'Weight', 'kg'],
  ['height', 'Height', 'cm'],
]

function toFormState(latest?: Vitals): VitalsFormState {
  const str = (n?: number) => (n && n > 0 ? String(n) : '')
  return {
    bpSystolic: str(latest?.bpSystolic),
    bpDiastolic: str(latest?.bpDiastolic),
    heartRate: str(latest?.heartRate),
    respiratoryRate: str(latest?.respiratoryRate),
    temperature: str(latest?.temperatureCelsius),
    spo2: str(latest?.spo2),
    weight: str(latest?.weightKg),
    height: str(latest?.heightCm),
  }
}

interface UpdateVitalsDialogProps {
  open: boolean
  onClose: () => void
  caseId: string
  latestVitals?: Vitals
}

export function UpdateVitalsDialog({
  open,
  onClose,
  caseId,
  latestVitals,
}: UpdateVitalsDialogProps) {
  const queryClient = useQueryClient()
  const [form, setForm] = useState<VitalsFormState>(() => toFormState(latestVitals))

  // Pre-fill from the latest vitals entry each time the dialog opens
  useEffect(() => {
    if (open) setForm(toFormState(latestVitals))
  }, [open, latestVitals])

  const num = (v: string) => {
    const n = parseFloat(v)
    return Number.isNaN(n) ? 0 : n
  }

  const weightKg = num(form.weight)
  const heightCm = num(form.height)
  const bmi =
    weightKg > 0 && heightCm > 0
      ? Number((weightKg / (heightCm / 100) ** 2).toFixed(1))
      : 0

  const saveMutation = useMutation({
    mutationFn: () =>
      addCaseVitals(caseId, {
        bpSystolic: num(form.bpSystolic),
        bpDiastolic: num(form.bpDiastolic),
        heartRate: num(form.heartRate),
        respiratoryRate: num(form.respiratoryRate),
        temperatureCelsius: num(form.temperature),
        spo2: num(form.spo2),
        weightKg,
        heightCm,
        bmi,
      }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['cases', caseId] })
      toast.success('Vitals updated')
      onClose()
    },
    onError: () => {
      toast.error('Failed to update vitals')
    },
  })

  if (!open) return null

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    const hasValue = Object.values(form).some((v) => v.trim() !== '')
    if (!hasValue) {
      toast.error('Enter at least one vital sign')
      return
    }
    saveMutation.mutate()
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm">
      <div className="relative w-full max-w-lg rounded-2xl border border-border-primary bg-background shadow-2xl">
        <div className="flex items-center justify-between border-b border-border-secondary px-5 py-4">
          <div className="flex items-center gap-2">
            <Activity className="h-4 w-4 text-primary" aria-hidden />
            <h2 className="text-base font-semibold text-foreground">Update Vitals</h2>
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
          <div className="grid grid-cols-2 gap-4">
            {VITAL_FIELDS.map(([key, label, unit]) => (
              <div key={key}>
                <label className="app-label" htmlFor={`update-vital-${key}`}>
                  {label} ({unit})
                </label>
                <input
                  id={`update-vital-${key}`}
                  type="number"
                  step="any"
                  className="app-input"
                  value={form[key]}
                  onChange={(e) =>
                    setForm((f) => ({ ...f, [key]: e.target.value }))
                  }
                />
              </div>
            ))}
          </div>

          <div className="rounded-lg border border-border-secondary bg-surface-secondary p-3 flex items-center justify-between">
            <p className="text-xs text-tertiary uppercase tracking-widest">Calculated BMI</p>
            <MonoValue size="sm" className="font-semibold text-foreground">
              {bmi > 0 ? `${bmi} kg/m²` : '—'}
            </MonoValue>
          </div>

          <div className="flex gap-3 pt-2">
            <button type="button" onClick={onClose} className="btn-secondary flex-1">
              Cancel
            </button>
            <button
              type="submit"
              className="btn-primary flex-1"
              disabled={saveMutation.isPending}
            >
              {saveMutation.isPending ? 'Saving…' : 'Update vitals'}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}
