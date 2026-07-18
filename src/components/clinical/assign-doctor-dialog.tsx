'use client'

import { useState, useEffect } from 'react'
import { X, Search, UserPlus, Check } from 'lucide-react'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { toast } from 'sonner'
import { cn } from '@/lib/utils'
import { listOrgMembers } from '@/lib/api/org'
import { assignCaseDoctor } from '@/lib/api/cases'
import type { OrganizationMember } from '@/types/user'

interface AssignDoctorDialogProps {
  open: boolean
  onClose: () => void
  caseId: string
  currentDoctorId?: string
  currentDoctorName?: string
}

function memberSpecialization(member: OrganizationMember): string | undefined {
  return member.specialization ?? (member as { specialty?: string }).specialty
}

export function AssignDoctorDialog({
  open,
  onClose,
  caseId,
  currentDoctorId,
  currentDoctorName,
}: AssignDoctorDialogProps) {
  const queryClient = useQueryClient()
  const [search, setSearch] = useState('')
  const [selectedId, setSelectedId] = useState<string | null>(null)

  const { data: members = [] } = useQuery({
    queryKey: ['org-members'],
    queryFn: listOrgMembers,
    staleTime: 60_000,
    enabled: open,
  })

  const doctors = members.filter((m) => m.role === 'doctor' && m.status === 'active')

  // Re-sync when dialog re-opens (pre-select the current doctor)
  useEffect(() => {
    if (open) {
      setSearch('')
      setSelectedId(
        currentDoctorId ??
          doctors.find((d) => d.name === currentDoctorName)?.clerkUserId ??
          null
      )
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open, currentDoctorId, currentDoctorName])

  const assignMutation = useMutation({
    mutationFn: (doctorId: string) => assignCaseDoctor(caseId, doctorId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['cases', caseId] })
      queryClient.invalidateQueries({ queryKey: ['cases'] })
      toast.success('Doctor assigned')
      onClose()
    },
    onError: () => {
      toast.error('Could not assign doctor')
    },
  })

  if (!open) return null

  const query = search.trim().toLowerCase()
  const filtered = query
    ? doctors.filter((d) => {
        const spec = memberSpecialization(d)
        return (
          (d.name ?? '').toLowerCase().includes(query) ||
          d.email.toLowerCase().includes(query) ||
          (spec ?? '').toLowerCase().includes(query)
        )
      })
    : doctors

  const isCurrent = (d: OrganizationMember) =>
    d.clerkUserId === currentDoctorId || (!currentDoctorId && d.name === currentDoctorName)

  const canAssign =
    Boolean(selectedId) &&
    !assignMutation.isPending &&
    selectedId !== (currentDoctorId ?? doctors.find((d) => d.name === currentDoctorName)?.clerkUserId)

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm">
      <div className="relative w-full max-w-md rounded-2xl border border-border-primary bg-background shadow-2xl">
        <div className="flex items-center justify-between border-b border-border-secondary px-5 py-4">
          <div className="flex items-center gap-2">
            <UserPlus className="h-4 w-4 text-primary" aria-hidden />
            <h2 className="text-base font-semibold text-foreground">Assign Doctor</h2>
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

        <div className="p-5 space-y-3">
          <div className="relative">
            <Search
              className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-tertiary"
              aria-hidden
            />
            <input
              type="text"
              className="app-input pl-9"
              placeholder="Search doctors by name or specialization…"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              aria-label="Search doctors"
              autoFocus
            />
          </div>

          <div
            className="max-h-64 space-y-1 overflow-y-auto rounded-xl border border-border-secondary p-1"
            role="listbox"
            aria-label="Doctors"
          >
            {filtered.length === 0 ? (
              <p className="py-6 text-center text-sm text-tertiary">
                {doctors.length === 0 ? 'No active doctors in this organization.' : 'No doctors match your search.'}
              </p>
            ) : (
              filtered.map((d) => {
                const selected = selectedId === d.clerkUserId
                const spec = memberSpecialization(d)
                return (
                  <button
                    key={d.clerkUserId}
                    type="button"
                    role="option"
                    aria-selected={selected}
                    onClick={() => setSelectedId(d.clerkUserId)}
                    className={cn(
                      'flex w-full items-center justify-between gap-3 rounded-lg px-3 py-2 text-left transition-colors',
                      selected
                        ? 'border border-primary/60 bg-surface-secondary'
                        : 'border border-transparent hover:bg-surface-secondary'
                    )}
                  >
                    <span className="min-w-0">
                      <span className="block truncate text-sm font-medium text-foreground">
                        {d.name ?? d.email}
                      </span>
                      <span className="block truncate text-xs text-tertiary">
                        {spec || 'General'}
                        {isCurrent(d) && ' · Currently assigned'}
                      </span>
                    </span>
                    {selected && <Check className="h-4 w-4 shrink-0 text-primary" aria-hidden />}
                  </button>
                )
              })
            )}
          </div>
        </div>

        <div className="flex gap-3 border-t border-border-secondary px-5 py-4">
          <button type="button" onClick={onClose} className="btn-secondary flex-1">
            Cancel
          </button>
          <button
            type="button"
            className="btn-primary flex-1"
            disabled={!canAssign}
            onClick={() => {
              if (selectedId) assignMutation.mutate(selectedId)
            }}
          >
            {assignMutation.isPending ? 'Assigning…' : 'Assign'}
          </button>
        </div>
      </div>
    </div>
  )
}
