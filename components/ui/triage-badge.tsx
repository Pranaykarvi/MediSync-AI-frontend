'use client'

import { cn } from '@/lib/utils/cn'

type TriageLevel = 'green' | 'yellow' | 'orange' | 'red'

interface TriageBadgeProps {
  level: TriageLevel
  showLabel?: boolean
  size?: 'sm' | 'md' | 'lg'
  className?: string
}

const triageConfig: Record<TriageLevel, { label: string; bg: string; text: string; border: string; dot: string }> = {
  green: {
    label: 'Non-Urgent',
    bg: 'bg-emerald-500/10',
    text: 'text-emerald-400',
    border: 'border-emerald-500/20',
    dot: 'bg-emerald-400',
  },
  yellow: {
    label: 'Urgent',
    bg: 'bg-yellow-500/10',
    text: 'text-yellow-400',
    border: 'border-yellow-500/20',
    dot: 'bg-yellow-400',
  },
  orange: {
    label: 'Semi-Critical',
    bg: 'bg-orange-500/10',
    text: 'text-orange-400',
    border: 'border-orange-500/20',
    dot: 'bg-orange-400',
  },
  red: {
    label: 'Critical',
    bg: 'bg-red-500/10',
    text: 'text-red-400',
    border: 'border-red-500/20',
    dot: 'bg-red-400',
  },
}

export function TriageBadge({ level, showLabel = true, size = 'sm', className }: TriageBadgeProps) {
  const config = triageConfig[level]

  return (
    <span
      className={cn(
        'inline-flex items-center gap-1.5 rounded border font-medium',
        size === 'sm' ? 'px-2 py-0.5 text-xs' : size === 'md' ? 'px-2.5 py-1 text-sm' : 'px-3 py-1.5 text-base',
        config.bg,
        config.text,
        config.border,
        className
      )}
      aria-label={`Triage level: ${config.label}`}
    >
      <span className={cn('rounded-full', config.dot, size === 'lg' ? 'h-2 w-2' : 'h-1.5 w-1.5')} />
      {showLabel && config.label}
    </span>
  )
}
