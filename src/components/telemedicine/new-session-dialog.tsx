'use client'

import { useState, useEffect } from 'react'
import { X, Video } from 'lucide-react'
import { useRouter } from 'next/navigation'
import { toast } from 'sonner'
import { useCreateTelemedicineSession } from '@/hooks/useTelemedicine'
import { useCurrentUser } from '@/hooks/useCurrentUser'
import { usePatients } from '@/hooks/usePatients'

interface NewSessionDialogProps {
  open: boolean
  onClose: () => void
  /** Pre-fill when opened from a case or patient context */
  initialPatientId?: string
  initialCaseId?: string
  /** Pre-fill when opened from specialist directory */
  initialSpecialistId?: string
  initialSpecialistName?: string
}

export function NewSessionDialog({
  open,
  onClose,
  initialPatientId,
  initialCaseId,
  initialSpecialistId,
  initialSpecialistName,
}: NewSessionDialogProps) {
  const router = useRouter()
  const { data: currentUser } = useCurrentUser()
  const { data: patients = [] } = usePatients()
  const createSession = useCreateTelemedicineSession()

  const [patientId, setPatientId] = useState(initialPatientId ?? '')
  const [caseId, setCaseId] = useState(initialCaseId ?? '')
  const [specialistName, setSpecialistName] = useState(initialSpecialistName ?? '')
  const [scheduledAt, setScheduledAt] = useState(() => {
    const d = new Date()
    d.setHours(d.getHours() + 1, 0, 0, 0)
    return d.toISOString().slice(0, 16)
  })

  // Re-sync when props change (e.g. dialog re-opened for different context)
  useEffect(() => {
    if (open) {
      setPatientId(initialPatientId ?? '')
      setCaseId(initialCaseId ?? '')
      setSpecialistName(initialSpecialistName ?? '')
    }
  }, [open, initialPatientId, initialCaseId, initialSpecialistName])

  if (!open) return null

  const selectedPatient = patients.find((p) => p.id === patientId)

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    if (!patientId) { toast.error('Select a patient'); return }
    if (!scheduledAt) { toast.error('Set a scheduled time'); return }

    try {
      const session = await createSession.mutateAsync({
        patientId,
        patientName: selectedPatient?.name ?? 'Unknown',
        caseId: caseId || undefined,
        doctorId: currentUser?.id ?? '',
        doctorName: currentUser?.name ?? '',
        specialistId: initialSpecialistId || undefined,
        specialistName: specialistName || undefined,
        scheduledAt: new Date(scheduledAt).toISOString(),
        status: 'scheduled',
      })
      toast.success('Telemedicine session scheduled')
      onClose()
      router.push(`/app/telemedicine/${session.id}`)
    } catch {
      toast.error('Failed to schedule session')
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm">
      <div className="relative w-full max-w-md rounded-2xl border border-border-primary bg-background shadow-2xl">
        <div className="flex items-center justify-between border-b border-border-secondary px-5 py-4">
          <div className="flex items-center gap-2">
            <Video className="h-4 w-4 text-primary" aria-hidden />
            <h2 className="text-base font-semibold text-foreground">New Telemedicine Session</h2>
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
          <div>
            <label className="app-label">Patient</label>
            {patients.length > 0 ? (
              <select
                className="app-select"
                value={patientId}
                onChange={(e) => setPatientId(e.target.value)}
                required
              >
                <option value="">Select patient…</option>
                {patients.map((p) => (
                  <option key={p.id} value={p.id}>{p.name}</option>
                ))}
              </select>
            ) : (
              <input
                type="text"
                className="app-input"
                placeholder="Patient ID"
                value={patientId}
                onChange={(e) => setPatientId(e.target.value)}
                required
              />
            )}
          </div>

          <div>
            <label className="app-label">Case ID <span className="text-tertiary">(optional)</span></label>
            <input
              type="text"
              className="app-input"
              placeholder="Leave blank if not case-linked"
              value={caseId}
              onChange={(e) => setCaseId(e.target.value)}
            />
          </div>

          <div>
            <label className="app-label">Specialist name <span className="text-tertiary">(optional)</span></label>
            <input
              type="text"
              className="app-input"
              placeholder="Consulting specialist"
              value={specialistName}
              onChange={(e) => setSpecialistName(e.target.value)}
            />
          </div>

          <div>
            <label className="app-label">Scheduled time</label>
            <input
              type="datetime-local"
              className="app-input"
              value={scheduledAt}
              onChange={(e) => setScheduledAt(e.target.value)}
              required
            />
          </div>

          <div className="flex gap-3 pt-2">
            <button type="button" onClick={onClose} className="btn-secondary flex-1">
              Cancel
            </button>
            <button
              type="submit"
              className="btn-primary flex-1"
              disabled={createSession.isPending}
            >
              {createSession.isPending ? 'Scheduling…' : 'Schedule Session'}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}
