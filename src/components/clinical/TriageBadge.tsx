'use client'

import { cn } from '@/lib/utils'
import type { TriageLevel } from '@/types/case'

export interface TriageBadgeProps {
  level: TriageLevel
  showLabel?: boolean
  size?: 'sm' | 'md' | 'lg'
  className?: string
}

const triageConfig: Record<
  TriageLevel,
  { label: string; bg: string; text: string; border: string; dot: string }
> = {
  green: {
    label: 'Non-Urgent',
    bg: 'bg-[var(--success-muted)]',
    text: 'text-triage-green',
    border: 'border-triage-green/20',
    dot: 'bg-triage-green',
  },
  yellow: {
    label: 'Urgent',
    bg: 'bg-[var(--warning-muted)]',
    text: 'text-triage-yellow',
    border: 'border-triage-yellow/20',
    dot: 'bg-triage-yellow',
  },
  orange: {
    label: 'Semi-Critical',
    bg: 'bg-[var(--warning-muted)]',
    text: 'text-triage-orange',
    border: 'border-triage-orange/20',
    dot: 'bg-triage-orange',
  },
  red: {
    label: 'Critical',
    bg: 'bg-[var(--danger-muted)]',
    text: 'text-triage-red',
    border: 'border-triage-red/20',
    dot: 'bg-triage-red',
  },
}

const sizeClasses = {
  sm: 'px-2 py-0.5 text-xs gap-1.5',
  md: 'px-2.5 py-1 text-sm gap-2',
  lg: 'px-3 py-1.5 text-base gap-2',
}

const dotSizes = {
  sm: 'h-1.5 w-1.5',
  md: 'h-2 w-2',
  lg: 'h-2.5 w-2.5',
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
        'inline-flex items-center whitespace-nowrap rounded border font-medium',
        sizeClasses[size],
        config.bg,
        config.text,
        config.border,
        level === 'red' && 'animate-pulse-slow',
        className
      )}
      aria-label={`Triage level: ${config.label}`}
    >
      <span
        className={cn('rounded-full shrink-0', config.dot, dotSizes[size])}
        aria-hidden
      />
      {showLabel && config.label}
    </span>
  )
}
