'use client'

import { cn } from '@/lib/utils'
import type { TriageLevel } from '@/types/case'

export interface TriageBadgeProps {
  level: TriageLevel
  showLabel?: boolean
  size?: 'sm' | 'md' | 'lg'
  className?: string
}

/** Pill = border + text + 8px dot. Never triage background fills. */
const triageConfig: Record<
  TriageLevel,
  { label: string; text: string; border: string; dot: string }
> = {
  green: {
    label: 'Non-Urgent',
    text: 'text-[var(--triage-green-text)]',
    border: 'border-[var(--triage-green-text)]/40',
    dot: 'bg-[var(--triage-green-text)]',
  },
  yellow: {
    label: 'Urgent',
    text: 'text-[var(--triage-yellow-text)]',
    border: 'border-[var(--triage-yellow-text)]/40',
    dot: 'bg-[var(--triage-yellow-text)]',
  },
  orange: {
    label: 'Semi-Critical',
    text: 'text-[var(--triage-orange-text)]',
    border: 'border-[var(--triage-orange-text)]/40',
    dot: 'bg-[var(--triage-orange-text)]',
  },
  red: {
    label: 'Critical',
    text: 'text-[var(--triage-red-text)]',
    border: 'border-[var(--triage-red-text)]/40',
    dot: 'bg-[var(--triage-red-text)]',
  },
}

const sizeClasses = {
  sm: 'px-2 py-0.5 text-xs gap-1.5',
  md: 'px-2.5 py-1 text-sm gap-1.5',
  lg: 'px-3 py-1.5 text-base gap-2',
}

export function TriageBadge({
  level,
  showLabel = true,
  size = 'sm',
  className,
}: TriageBadgeProps) {
  const config = triageConfig[level]

  return (
    <span
      className={cn(
        'inline-flex items-center whitespace-nowrap rounded-full border bg-background font-medium',
        sizeClasses[size],
        config.border,
        config.text,
        className
      )}
      aria-label={`Triage level: ${config.label}`}
    >
      <span className={cn('h-2 w-2 shrink-0 rounded-full', config.dot)} aria-hidden />
      {showLabel && config.label}
    </span>
  )
}
