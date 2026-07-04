'use client'

import { cn } from '@/lib/utils/cn'
import { MonoValue } from '@/components/ui/mono-value'
import { TriageBadge } from '@/components/ui/triage-badge'
import { StatusBadge } from '@/components/ui/status-badge'
import { User, MapPin, Phone, Droplets } from 'lucide-react'

interface PatientHeaderProps {
  name: string
  id: string
  age: number
  gender: 'male' | 'female' | 'other'
  bloodGroup?: string
  location?: string
  contact?: string
  triageLevel?: 'green' | 'yellow' | 'orange' | 'red'
  caseId?: string
  department?: string
  pipelineStatus?: 'idle' | 'running' | 'complete' | 'error'
  className?: string
  compact?: boolean
}

const genderLabel = { male: 'M', female: 'F', other: 'O' }

export function PatientHeader({
  name,
  id,
  age,
  gender,
  bloodGroup,
  location,
  contact,
  triageLevel,
  caseId,
  department,
  pipelineStatus,
  className,
  compact = false,
}: PatientHeaderProps) {
  return (
    <div
      className={cn(
        'flex flex-wrap items-start gap-4 rounded-xl border border-[#1E2D45] bg-[#111827] p-4',
        className
      )}
    >
      {/* Avatar */}
      <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-[#1A2235] border border-[#1E2D45]">
        <User className="h-5 w-5 text-[#475569]" aria-hidden />
      </div>

      {/* Main info */}
      <div className="flex-1 min-w-0">
        <div className="flex flex-wrap items-center gap-2 mb-1">
          <h2 className="text-lg font-semibold text-[#F1F5F9]">{name}</h2>
          {triageLevel && <TriageBadge level={triageLevel} />}
          {pipelineStatus && pipelineStatus !== 'idle' && (
            <StatusBadge
              label={pipelineStatus === 'running' ? 'Pipeline Running' : pipelineStatus === 'complete' ? 'Analysis Complete' : 'Pipeline Error'}
              variant={pipelineStatus === 'running' ? 'info' : pipelineStatus === 'complete' ? 'success' : 'danger'}
              dot
            />
          )}
        </div>

        <div className="flex flex-wrap items-center gap-x-4 gap-y-1">
          <span className="text-sm text-[#94A3B8]">
            {age}y · {genderLabel[gender]}
          </span>
          {bloodGroup && (
            <span className="flex items-center gap-1 text-sm text-[#94A3B8]">
              <Droplets className="h-3 w-3" aria-hidden />
              {bloodGroup}
            </span>
          )}
          {location && (
            <span className="flex items-center gap-1 text-sm text-[#94A3B8]">
              <MapPin className="h-3 w-3" aria-hidden />
              {location}
            </span>
          )}
          {contact && !compact && (
            <span className="flex items-center gap-1 text-sm text-[#94A3B8]">
              <Phone className="h-3 w-3" aria-hidden />
              {contact}
            </span>
          )}
        </div>

        {!compact && (
          <div className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-[#475569]">
            <span>
              Patient ID: <MonoValue size="xs">{id}</MonoValue>
            </span>
            {caseId && (
              <span>
                Case: <MonoValue size="xs">{caseId}</MonoValue>
              </span>
            )}
            {department && <span>Department: {department}</span>}
          </div>
        )}
      </div>
    </div>
  )
}
