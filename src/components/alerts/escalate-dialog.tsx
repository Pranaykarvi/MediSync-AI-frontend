'use client'

import { useState, useEffect } from 'react'
import { ArrowUpCircle, X } from 'lucide-react'

interface EscalateDialogProps {
  open: boolean
  onClose: () => void
  /** Called with the escalation note; should throw/reject on failure so the dialog stays open */
  onConfirm: (note: string) => Promise<void>
}

export function EscalateDialog({ open, onClose, onConfirm }: EscalateDialogProps) {
  const [note, setNote] = useState('')
  const [submitting, setSubmitting] = useState(false)

  // Reset the note each time the dialog is opened for a new alert
  useEffect(() => {
    if (open) setNote('')
  }, [open])

  if (!open) return null

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setSubmitting(true)
    try {
      await onConfirm(note.trim())
      onClose()
    } catch {
      // Error is surfaced by the caller (toast); keep the dialog open
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm">
      <div className="relative w-full max-w-md rounded-2xl border border-border-primary bg-background shadow-2xl">
        <div className="flex items-center justify-between border-b border-border-secondary px-5 py-4">
          <div className="flex items-center gap-2">
            <ArrowUpCircle className="h-4 w-4 text-primary" aria-hidden />
            <h2 className="text-base font-semibold text-foreground">Escalate alert</h2>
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
            <label className="app-label" htmlFor="escalate-note">
              Escalate to whom? Add context for the receiving clinician
            </label>
            <textarea
              id="escalate-note"
              className="app-input min-h-24 resize-y"
              placeholder="e.g. Escalating to on-call cardiologist — patient trending toward cardiogenic shock…"
              value={note}
              onChange={(e) => setNote(e.target.value)}
              rows={4}
            />
          </div>

          <div className="flex gap-3 pt-2">
            <button type="button" onClick={onClose} className="btn-secondary flex-1">
              Cancel
            </button>
            <button type="submit" className="btn-primary flex-1" disabled={submitting}>
              {submitting ? 'Escalating…' : 'Escalate'}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}
