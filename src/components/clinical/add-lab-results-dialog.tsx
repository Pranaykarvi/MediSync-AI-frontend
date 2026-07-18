'use client'

import { useState, useEffect } from 'react'
import { X, FlaskConical } from 'lucide-react'
import { useMutation, useQueryClient } from '@tanstack/react-query'
import { toast } from 'sonner'
import { LabPanelForm, createPanelRows } from '@/components/forms/lab-panel-form'
import type { LabResultRow } from '@/components/forms/lab-panel-form'
import { addCaseLabs } from '@/lib/api/cases'

interface AddLabResultsDialogProps {
  open: boolean
  onClose: () => void
  caseId: string
}

export function AddLabResultsDialog({ open, onClose, caseId }: AddLabResultsDialogProps) {
  const queryClient = useQueryClient()
  const [rows, setRows] = useState<LabResultRow[]>(() => createPanelRows('CBC'))
  const [formSession, setFormSession] = useState(0)

  // Re-seed with the CBC panel each time the dialog opens
  useEffect(() => {
    if (open) {
      setRows(createPanelRows('CBC'))
      setFormSession((s) => s + 1)
    }
  }, [open])

  const saveMutation = useMutation({
    mutationFn: (labs: LabResultRow[]) =>
      addCaseLabs(
        caseId,
        labs.map(({ id: _id, ...rest }) => rest)
      ),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['cases', caseId] })
      toast.success('Lab results added')
      onClose()
    },
    onError: () => {
      toast.error('Failed to add lab results')
    },
  })

  if (!open) return null

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    const filled = rows.filter((r) => r.value.trim() !== '')
    if (filled.length === 0) {
      toast.error('Enter at least one lab value')
      return
    }
    saveMutation.mutate(filled)
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm">
      <div className="relative w-full max-w-2xl rounded-2xl border border-border-primary bg-background shadow-2xl">
        <div className="flex items-center justify-between border-b border-border-secondary px-5 py-4">
          <div className="flex items-center gap-2">
            <FlaskConical className="h-4 w-4 text-primary" aria-hidden />
            <h2 className="text-base font-semibold text-foreground">Add Lab Results</h2>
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

        <form onSubmit={handleSubmit}>
          <div className="max-h-[60vh] overflow-y-auto p-5">
            <LabPanelForm key={formSession} value={rows} onChange={setRows} />
          </div>

          <div className="flex gap-3 border-t border-border-secondary px-5 py-4">
            <button type="button" onClick={onClose} className="btn-secondary flex-1">
              Cancel
            </button>
            <button
              type="submit"
              className="btn-primary flex-1"
              disabled={saveMutation.isPending}
            >
              {saveMutation.isPending ? 'Saving…' : 'Save results'}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}
