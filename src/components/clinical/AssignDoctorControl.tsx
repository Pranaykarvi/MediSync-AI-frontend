'use client'

import { useQuery } from '@tanstack/react-query'
import { listOrgMembers } from '@/lib/api/org'
import { useAssignDoctor } from '@/hooks/useCases'

interface AssignDoctorControlProps {
  caseId: string
  currentDoctorName?: string
  className?: string
}

export function AssignDoctorControl({
  caseId,
  currentDoctorName,
  className,
}: AssignDoctorControlProps) {
  const { data: members = [] } = useQuery({
    queryKey: ['org-members'],
    queryFn: listOrgMembers,
    staleTime: 60_000,
  })

  const doctors = members.filter((m) => m.role === 'doctor' && m.status === 'active')
  const mutation = useAssignDoctor(caseId)

  if (doctors.length === 0) return null

  return (
    <select
      className={`app-select app-input-sm ${className ?? ''}`}
      defaultValue=""
      disabled={mutation.isPending}
      onChange={(e) => {
        if (e.target.value) mutation.mutate(e.target.value)
      }}
      aria-label="Assign doctor"
    >
      <option value="" disabled>
        {currentDoctorName ? `Dr. ${currentDoctorName}` : 'Assign doctor…'}
      </option>
      {doctors.map((d) => (
        <option key={d.clerkUserId} value={d.clerkUserId}>
          {d.name ?? d.email}
        </option>
      ))}
    </select>
  )
}
