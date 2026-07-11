'use client'

import { cn } from '@/lib/utils/cn'
import { MonoValue } from '@/components/ui/MonoValue'
import { TriageBadge } from '@/components/clinical/TriageBadge'
import { StatusBadge } from '@/components/ui/StatusBadge'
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
        'card flex flex-wrap items-start gap-4 p-6',
        className
      )}
    >
      <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-surface-secondary border border-border-secondary">
        <User className="h-5 w-5 text-tertiary" aria-hidden />
      </div>

      <div className="flex-1 min-w-0">
        <div className="flex flex-wrap items-center gap-2 mb-1">
          <h2 className="font-display text-lg font-semibold text-foreground">{name}</h2>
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
          <span className="text-sm text-secondary">
            <MonoValue size="sm" className="text-secondary">
              {age}y
            </MonoValue>{' '}
            · {genderLabel[gender]}
          </span>
          {bloodGroup && (
            <span className="flex items-center gap-1 text-sm text-secondary">
              <Droplets className="h-3 w-3" aria-hidden />
              {bloodGroup}
            </span>
          )}
          {location && (
            <span className="flex items-center gap-1 text-sm text-secondary">
              <MapPin className="h-3 w-3" aria-hidden />
              {location}
            </span>
          )}
          {contact && !compact && (
            <span className="flex items-center gap-1 text-sm text-secondary">
              <Phone className="h-3 w-3" aria-hidden />
              {contact}
            </span>
          )}
        </div>

        {!compact && (
          <div className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-tertiary">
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
