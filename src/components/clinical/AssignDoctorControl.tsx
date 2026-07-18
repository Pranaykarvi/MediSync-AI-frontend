'use client'

import { useState } from 'react'
import { UserPlus } from 'lucide-react'
import { AssignDoctorDialog } from './assign-doctor-dialog'

interface AssignDoctorControlProps {
  caseId: string
  currentDoctorId?: string
  currentDoctorName?: string
  className?: string
}

export function AssignDoctorControl({
  caseId,
  currentDoctorId,
  currentDoctorName,
  className,
}: AssignDoctorControlProps) {
  const [dialogOpen, setDialogOpen] = useState(false)

  return (
    <>
      <button
        type="button"
        className={`btn-secondary btn-sm inline-flex items-center gap-1.5 ${className ?? ''}`}
        onClick={() => setDialogOpen(true)}
        aria-label="Assign doctor"
      >
        <UserPlus className="h-3.5 w-3.5" aria-hidden />
        {currentDoctorName ? `Dr. ${currentDoctorName}` : 'Assign doctor'}
      </button>
      <AssignDoctorDialog
        open={dialogOpen}
        onClose={() => setDialogOpen(false)}
        caseId={caseId}
        currentDoctorId={currentDoctorId}
        currentDoctorName={currentDoctorName}
      />
    </>
  )
}
