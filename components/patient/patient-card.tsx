'use client'

import Link from 'next/link'
import { User } from 'lucide-react'
import { cn } from '@/lib/utils/cn'
import { MonoValue } from '@/components/ui/mono-value'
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
        'rounded-card border border-border bg-bg-elevated p-4 transition-colors',
        href && 'hover:border-primary/40 hover:bg-bg-surface',
        className
      )}
    >
      <div className="flex items-start gap-3">
        <div
          className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-primary-glow text-primary"
          aria-hidden
        >
          <User className="h-5 w-5" />
        </div>
        <div className="min-w-0 flex-1">
          <div className="flex items-start justify-between gap-2">
            <div className="min-w-0">
              <h3 className="text-base font-medium text-text-primary truncate">{patient.name}</h3>
              <MonoValue size="xs" className="text-text-muted">
                {patient.abhaId ?? patient.id}
              </MonoValue>
            </div>
            <MonoValue size="xs" className="text-text-secondary shrink-0">
              {patient.age}y · {patient.gender.charAt(0).toUpperCase()}
            </MonoValue>
          </div>
          <div className="mt-2 flex flex-wrap gap-1">
            {patient.chronicConditions.slice(0, 3).map((c) => (
              <span
                key={c}
                className="rounded-compact border border-border bg-bg-surface px-1.5 py-0.5 text-xs text-text-secondary"
              >
                {c}
              </span>
            ))}
          </div>
          <div className="mt-2 flex items-center justify-between text-xs text-text-muted">
            <span>
              Last visit:{' '}
              {patient.lastVisit
                ? new Date(patient.lastVisit).toLocaleDateString('en-IN')
                : '—'}
            </span>
            <span>{patient.totalCases} cases</span>
          </div>
        </div>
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
