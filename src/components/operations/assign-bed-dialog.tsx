'use client'

import { useState, useEffect } from 'react'
import { BedDouble, Search, X } from 'lucide-react'
import { useQuery } from '@tanstack/react-query'
import { toast } from 'sonner'
import { getPatients, getPatientCases } from '@/lib/api/patients'
import { useUpdateBed } from '@/hooks/useOperations'
import type { BedData } from '@/lib/api/operations'
import type { Patient } from '@/types/patient'

interface AssignBedDialogProps {
  open: boolean
  onClose: () => void
  bed: BedData | null
}

export function AssignBedDialog({ open, onClose, bed }: AssignBedDialogProps) {
  const updateBed = useUpdateBed()

  const [search, setSearch] = useState('')
  const [debouncedSearch, setDebouncedSearch] = useState('')
  const [selectedPatient, setSelectedPatient] = useState<Patient | null>(null)
  const [caseId, setCaseId] = useState('')

  // Reset form each time the dialog opens
  useEffect(() => {
    if (open) {
      setSearch('')
      setDebouncedSearch('')
      setSelectedPatient(null)
      setCaseId('')
    }
  }, [open])

  // Debounce the patient search input
  useEffect(() => {
    const timer = setTimeout(() => setDebouncedSearch(search.trim()), 300)
    return () => clearTimeout(timer)
  }, [search])

  const patientsQuery = useQuery({
    queryKey: ['patients', 'search', debouncedSearch],
    queryFn: () => getPatients(debouncedSearch),
    enabled: open && !selectedPatient && debouncedSearch.length > 0,
  })

  const casesQuery = useQuery({
    queryKey: ['patients', selectedPatient?.id, 'cases'],
    queryFn: () => getPatientCases(selectedPatient!.id),
    enabled: open && Boolean(selectedPatient),
  })

  if (!open || !bed) return null

  const results = patientsQuery.data ?? []
  const openCases = (casesQuery.data ?? []).filter((c) => c.status !== 'closed')

  function selectPatient(patient: Patient) {
    setSelectedPatient(patient)
    setCaseId('')
    setSearch(patient.name)
  }

  function clearPatient() {
    setSelectedPatient(null)
    setCaseId('')
    setSearch('')
    setDebouncedSearch('')
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    if (!selectedPatient || !bed) {
      toast.error('Select a patient')
      return
    }
    try {
      await updateBed.mutateAsync({
        id: bed.id,
        updates: {
          isOccupied: true,
          patientName: selectedPatient.name,
          patientId: selectedPatient.id,
          caseId: caseId || undefined,
        },
      })
      toast.success('Bed assigned')
      onClose()
    } catch {
      // useUpdateBed surfaces the error toast
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm">
      <div className="relative w-full max-w-md rounded-2xl border border-border-primary bg-background shadow-2xl">
        <div className="flex items-center justify-between border-b border-border-secondary px-5 py-4">
          <div className="flex items-center gap-2">
            <BedDouble className="h-4 w-4 text-primary" aria-hidden />
            <h2 className="text-base font-semibold text-foreground">
              Assign Patient — Bed {bed.bedNumber}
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
          <div>
            <label className="app-label" htmlFor="assign-bed-patient">
              Patient
            </label>
            <div className="relative">
              <Search
                className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-tertiary"
                aria-hidden
              />
              <input
                id="assign-bed-patient"
                type="text"
                className="app-input pl-9"
                placeholder="Search patients by name…"
                value={search}
                onChange={(e) => {
                  setSearch(e.target.value)
                  if (selectedPatient) setSelectedPatient(null)
                }}
                autoComplete="off"
                required
              />
              {selectedPatient ? (
                <button
                  type="button"
                  onClick={clearPatient}
                  className="absolute right-2 top-1/2 -translate-y-1/2 rounded-lg p-1 text-tertiary hover:bg-surface-secondary hover:text-foreground"
                  aria-label="Clear selected patient"
                >
                  <X className="h-3.5 w-3.5" />
                </button>
              ) : null}
            </div>

            {!selectedPatient && debouncedSearch.length > 0 ? (
              <div className="mt-2 max-h-48 overflow-y-auto rounded-xl border border-border-secondary bg-background">
                {patientsQuery.isLoading ? (
                  <p className="px-3 py-2.5 text-sm text-tertiary">Searching…</p>
                ) : results.length === 0 ? (
                  <p className="px-3 py-2.5 text-sm text-tertiary">No patients found.</p>
                ) : (
                  results.map((p) => (
                    <button
                      key={p.id}
                      type="button"
                      onClick={() => selectPatient(p)}
                      className="flex w-full items-center justify-between gap-2 px-3 py-2.5 text-left transition-colors hover:bg-surface-secondary"
                    >
                      <span className="truncate text-sm font-medium text-foreground">
                        {p.name}
                      </span>
                      <span className="shrink-0 text-xs text-tertiary">
                        {p.age} · {p.gender}
                      </span>
                    </button>
                  ))
                )}
              </div>
            ) : null}
          </div>

          {selectedPatient ? (
            <div>
              <label className="app-label" htmlFor="assign-bed-case">
                Case <span className="text-tertiary">(optional)</span>
              </label>
              {casesQuery.isLoading ? (
                <p className="text-sm text-tertiary">Loading cases…</p>
              ) : openCases.length > 0 ? (
                <select
                  id="assign-bed-case"
                  className="app-select"
                  value={caseId}
                  onChange={(e) => setCaseId(e.target.value)}
                >
                  <option value="">No linked case</option>
                  {openCases.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.chiefComplaint} — {c.status.replace('_', ' ')}
                    </option>
                  ))}
                </select>
              ) : (
                <p className="text-sm text-tertiary">No open cases for this patient.</p>
              )}
            </div>
          ) : null}

          <div className="flex gap-3 pt-2">
            <button type="button" onClick={onClose} className="btn-secondary flex-1">
              Cancel
            </button>
            <button
              type="submit"
              className="btn-primary flex-1"
              disabled={updateBed.isPending || !selectedPatient}
            >
              {updateBed.isPending ? 'Assigning…' : 'Assign Patient'}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}
