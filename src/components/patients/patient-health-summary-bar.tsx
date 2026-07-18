'use client'

import { Activity, AlertTriangle, Clock, FileText, Pill } from 'lucide-react'
import type { LucideIcon } from 'lucide-react'
import { cn, formatRelativeTime } from '@/lib/utils'
import type { HealthSummary } from '@/types/patient'

interface PatientHealthSummaryBarProps {
  summary: HealthSummary
  className?: string
}

interface StatChip {
  key: string
  icon: LucideIcon
  label: string
  value: string
  danger?: boolean
}

export function PatientHealthSummaryBar({ summary, className }: PatientHealthSummaryBarProps) {
  const chips: StatChip[] = [
    {
      key: 'interactions',
      icon: Activity,
      label: 'Total interactions',
      value: String(summary.totalInteractions),
    },
    {
      key: 'last-interaction',
      icon: Clock,
      label: 'Last interaction',
      value: summary.lastInteraction ? formatRelativeTime(summary.lastInteraction) : '—',
    },
    {
      key: 'diagnoses',
      icon: FileText,
      label: 'Diagnoses on record',
      value: String(summary.diagnosisHistory.length),
    },
    {
      key: 'prescriptions',
      icon: Pill,
      label: 'Prescriptions issued',
      value: String(summary.prescriptionHistory.length),
    },
    {
      key: 'alerts',
      icon: AlertTriangle,
      label: 'Alerts triggered',
      value: String(summary.alertCount),
      danger: summary.alertCount > 0,
    },
  ]

  return (
    <div
      className={cn('flex flex-wrap items-stretch gap-2', className)}
      aria-label="Patient health summary"
    >
      {chips.map((chip) => {
        const Icon = chip.icon
        return (
          <div
            key={chip.key}
            className={cn(
              'flex items-center gap-2.5 rounded-lg border bg-surface-secondary px-3 py-2',
              chip.danger ? 'border-danger/40' : 'border-border-secondary'
            )}
          >
            <Icon
              className={cn('h-4 w-4 shrink-0', chip.danger ? 'text-danger' : 'text-tertiary')}
              aria-hidden
            />
            <div className="min-w-0">
              <span
                className={cn(
                  'block font-mono text-sm font-semibold leading-tight',
                  chip.danger ? 'text-danger' : 'text-foreground'
                )}
              >
                {chip.value}
              </span>
              <span className="block text-2xs text-tertiary leading-tight whitespace-nowrap">
                {chip.label}
              </span>
            </div>
          </div>
        )
      })}
    </div>
  )
}
