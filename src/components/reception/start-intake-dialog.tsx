'use client'

import { useEffect, useState } from 'react'
import { X, Search, PhoneOutgoing, Check, UserPlus } from 'lucide-react'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { toast } from 'sonner'
import { cn } from '@/lib/utils'
import apiClient from '@/lib/api/client'
import { getPatients } from '@/lib/api/patients'
import { createIntakeLink } from '@/lib/api/voice'
import type { Patient } from '@/types/patient'

export interface StartIntakeDefaultPatient {
  id: string
  name: string
  contact?: string
}

export interface StartIntakeDialogProps {
  open: boolean
  onClose: () => void
  /** Pre-select an existing patient (e.g. when opened from a patient page). */
  defaultPatient?: StartIntakeDefaultPatient
}

/** Minimal quick-registration for reception — POST /patients requires name + gender. */
async function quickCreatePatient(payload: { name: string; contact?: string }): Promise<Patient> {
  const { data } = await apiClient.post<Patient>('/patients', {
    name: payload.name,
    gender: 'other',
    language: 'en-IN',
    ...(payload.contact ? { contact: payload.contact } : {}),
  })
  return data
}

export function StartIntakeDialog({ open, onClose, defaultPatient }: StartIntakeDialogProps) {
  const queryClient = useQueryClient()
  const [mode, setMode] = useState<'existing' | 'new'>('existing')
  const [search, setSearch] = useState('')
  const [debouncedSearch, setDebouncedSearch] = useState('')
  const [selectedPatient, setSelectedPatient] = useState<StartIntakeDefaultPatient | null>(null)
  const [newName, setNewName] = useState('')
  const [phone, setPhone] = useState('')

  // Reset state each time the dialog opens.
  useEffect(() => {
    if (open) {
      setMode('existing')
      setSearch('')
      setDebouncedSearch('')
      setSelectedPatient(defaultPatient ?? null)
      setNewName('')
      setPhone(defaultPatient?.contact ?? '')
    }
  }, [open, defaultPatient])

  // Debounced patient search
  useEffect(() => {
    const t = setTimeout(() => setDebouncedSearch(search.trim()), 300)
    return () => clearTimeout(t)
  }, [search])

  const { data: results = [], isFetching } = useQuery({
    queryKey: ['patients', 'intake-search', debouncedSearch],
    queryFn: () => getPatients(debouncedSearch || undefined),
    enabled: open && mode === 'existing' && debouncedSearch.length > 0,
  })

  const startMutation = useMutation({
    mutationFn: async () => {
      let patientId: string
      if (mode === 'new') {
        const created = await quickCreatePatient({
          name: newName.trim(),
          contact: phone.trim() || undefined,
        })
        patientId = created.id
      } else {
        if (!selectedPatient) throw new Error('No patient selected')
        patientId = selectedPatient.id
      }
      return createIntakeLink({ patientId, phone: phone.trim() || undefined })
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['reception'] })
      queryClient.invalidateQueries({ queryKey: ['patients'] })
      toast.success(
        phone.trim() ? `Intake link sent to ${phone.trim()}` : 'Intake link created'
      )
      onClose()
    },
    onError: () => {
      toast.error('Could not start the intake call')
    },
  })

  if (!open) return null

  const canStart =
    !startMutation.isPending &&
    (mode === 'new' ? newName.trim().length >= 2 : Boolean(selectedPatient))

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm">
      <div className="relative w-full max-w-md rounded-2xl border border-border-primary bg-background shadow-2xl">
        <div className="flex items-center justify-between border-b border-border-secondary px-5 py-4">
          <div className="flex items-center gap-2">
            <PhoneOutgoing className="h-4 w-4 text-primary" aria-hidden />
            <h2 className="text-base font-semibold text-foreground">Start Intake Call</h2>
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

        <div className="p-5 space-y-4">
          <div className="flex gap-1 rounded-lg border border-border-secondary bg-surface-secondary p-1">
            {(['existing', 'new'] as const).map((m) => (
              <button
                key={m}
                type="button"
                onClick={() => setMode(m)}
                className={cn(
                  'flex-1 rounded-md px-3 py-1.5 text-sm font-medium transition-colors',
                  mode === m
                    ? 'bg-background text-foreground shadow-sm'
                    : 'text-tertiary hover:text-foreground'
                )}
              >
                {m === 'existing' ? 'Existing patient' : 'New patient'}
              </button>
            ))}
          </div>

          {mode === 'existing' ? (
            <div className="space-y-2">
              <div className="relative">
                <Search
                  className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-tertiary"
                  aria-hidden
                />
                <input
                  type="text"
                  className="app-input pl-9"
                  placeholder="Search patients by name…"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  aria-label="Search patients"
                  autoFocus
                />
              </div>

              {selectedPatient && (
                <div className="flex items-center justify-between gap-2 rounded-lg border border-primary/60 bg-surface-secondary px-3 py-2">
                  <span className="min-w-0">
                    <span className="block truncate text-sm font-medium text-foreground">
                      {selectedPatient.name}
                    </span>
                    {selectedPatient.contact && (
                      <span className="block truncate font-mono-clinical text-xs text-tertiary">
                        {selectedPatient.contact}
                      </span>
                    )}
                  </span>
                  <Check className="h-4 w-4 shrink-0 text-primary" aria-hidden />
                </div>
              )}

              {debouncedSearch.length > 0 && (
                <div
                  className="max-h-48 space-y-1 overflow-y-auto rounded-xl border border-border-secondary p-1"
                  role="listbox"
                  aria-label="Patients"
                >
                  {results.length === 0 ? (
                    <p className="py-4 text-center text-sm text-tertiary">
                      {isFetching ? 'Searching…' : 'No patients match your search.'}
                    </p>
                  ) : (
                    results.map((p) => (
                      <button
                        key={p.id}
                        type="button"
                        role="option"
                        aria-selected={selectedPatient?.id === p.id}
                        onClick={() => {
                          setSelectedPatient({ id: p.id, name: p.name, contact: p.contact })
                          setPhone(p.contact ?? '')
                        }}
                        className={cn(
                          'flex w-full items-center justify-between gap-3 rounded-lg px-3 py-2 text-left transition-colors',
                          selectedPatient?.id === p.id
                            ? 'border border-primary/60 bg-surface-secondary'
                            : 'border border-transparent hover:bg-surface-secondary'
                        )}
                      >
                        <span className="min-w-0">
                          <span className="block truncate text-sm font-medium text-foreground">
                            {p.name}
                          </span>
                          <span className="block truncate text-xs text-tertiary">
                            {[p.contact, p.location?.district].filter(Boolean).join(' · ') ||
                              'No contact on file'}
                          </span>
                        </span>
                        {selectedPatient?.id === p.id && (
                          <Check className="h-4 w-4 shrink-0 text-primary" aria-hidden />
                        )}
                      </button>
                    ))
                  )}
                </div>
              )}
            </div>
          ) : (
            <div className="space-y-3">
              <div>
                <label
                  htmlFor="intake-new-name"
                  className="mb-1 block text-xs font-medium text-secondary"
                >
                  Patient name
                </label>
                <input
                  id="intake-new-name"
                  type="text"
                  className="app-input"
                  placeholder="Full name"
                  value={newName}
                  onChange={(e) => setNewName(e.target.value)}
                  autoFocus
                />
              </div>
              <p className="flex items-center gap-1.5 text-xs text-tertiary">
                <UserPlus className="h-3.5 w-3.5" aria-hidden />
                A patient record will be created before the call is started.
              </p>
            </div>
          )}

          <div>
            <label
              htmlFor="intake-phone"
              className="mb-1 block text-xs font-medium text-secondary"
            >
              Phone number
            </label>
            <input
              id="intake-phone"
              type="tel"
              className="app-input font-mono-clinical"
              placeholder="+91 98765 43210"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
            />
            <p className="mt-1 text-xs text-tertiary">
              The Aarogya intake link will be sent to this number by SMS.
            </p>
          </div>
        </div>

        <div className="flex gap-3 border-t border-border-secondary px-5 py-4">
          <button type="button" onClick={onClose} className="btn-secondary flex-1">
            Cancel
          </button>
          <button
            type="button"
            className="btn-primary flex-1"
            disabled={!canStart}
            onClick={() => startMutation.mutate()}
          >
            {startMutation.isPending ? 'Starting…' : 'Start Intake Call'}
          </button>
        </div>
      </div>
    </div>
  )
}
