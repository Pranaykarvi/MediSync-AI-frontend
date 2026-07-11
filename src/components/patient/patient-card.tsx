'use client'

import Link from 'next/link'
import { User, ChevronRight } from 'lucide-react'
import { cn } from '@/lib/utils'
import { MonoValue } from '@/components/ui/MonoValue'
import type { Patient } from '@/types/patient'

interface PatientCardProps {
  patient: Patient
  href?: string
  className?: string
}

export function PatientCard({ patient, href, className }: PatientCardProps) {
  const content = (
    <div
      className={cn(
        'group relative overflow-hidden rounded-xl border border-border-primary bg-background p-6 transition-colors duration-fast',
        href && 'hover:border-foreground/30',
        className
      )}
    >
      <div className="flex items-start gap-4">
        <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-border-secondary bg-surface-secondary text-tertiary">
          <User className="h-5 w-5" aria-hidden />
        </div>
        <div className="min-w-0 flex-1">
          <div className="flex items-start justify-between gap-2">
            <div className="min-w-0">
              <h3 className="truncate text-base font-semibold text-foreground">{patient.name}</h3>
              <MonoValue size="xs" color="muted" className="mt-0.5 block">
                {patient.abhaId ?? patient.id}
              </MonoValue>
            </div>
            <MonoValue size="xs" color="muted" className="shrink-0">
              {patient.age}y · {patient.gender.charAt(0).toUpperCase()}
            </MonoValue>
          </div>
          {patient.chronicConditions.length > 0 && (
            <div className="mt-3 flex flex-wrap gap-1.5">
              {patient.chronicConditions.slice(0, 3).map((c) => (
                <span
                  key={c}
                  className="rounded-md border border-border-secondary bg-surface-secondary px-2 py-0.5 text-2xs font-medium text-secondary"
                >
                  {c}
                </span>
              ))}
            </div>
          )}
          <div className="mt-3 flex items-center justify-between border-t border-border-secondary pt-3 text-xs text-tertiary">
            <span>
              Last visit:{' '}
              <MonoValue size="xs" color="muted">
                {patient.lastVisit
                  ? new Date(patient.lastVisit).toLocaleDateString('en-IN')
                  : '—'}
              </MonoValue>
            </span>
            <span className="font-medium text-secondary">
              <MonoValue size="xs" className="text-secondary">
                {patient.totalCases}
              </MonoValue>{' '}
              cases
            </span>
          </div>
        </div>
        {href && (
          <ChevronRight className="h-4 w-4 shrink-0 text-tertiary opacity-0 transition-opacity group-hover:opacity-100" aria-hidden />
        )}
      </div>
    </div>
  )

  if (href) {
    return (
      <Link href={href} aria-label={`View patient ${patient.name}`}>
        {content}
      </Link>
    )
  }

  return content
}
