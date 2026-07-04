'use client'

import { cn } from '@/lib/utils'

export type StatusBadgeVariant =
  | 'default'
  | 'success'
  | 'warning'
  | 'danger'
  | 'info'
  | 'muted'

export interface StatusBadgeProps {
  label: string
  variant?: StatusBadgeVariant
  size?: 'sm' | 'md'
  dot?: boolean
  className?: string
}

const variantStyles: Record<StatusBadgeVariant, string> = {
  default:
    'bg-bg-elevated text-text-secondary border-border-subtle',
  success:
    'bg-[var(--success-muted)] text-success border-success/20',
  warning:
    'bg-[var(--warning-muted)] text-warning border-warning/20',
  danger:
    'bg-[var(--danger-muted)] text-danger border-danger/20',
  info:
    'bg-[var(--info-muted)] text-info border-info/20',
  muted:
    'bg-bg-elevated text-text-muted border-border-subtle',
}

const dotColors: Record<StatusBadgeVariant, string> = {
  default: 'bg-text-muted',
  success: 'bg-success',
  warning: 'bg-warning',
  danger: 'bg-danger',
  info: 'bg-info',
  muted: 'bg-text-muted',
}

export function StatusBadge({
  label,
  variant = 'default',
  size = 'sm',
  dot = false,
  className,
}: StatusBadgeProps) {
  return (
    <span
      className={cn(
        'inline-flex items-center gap-1.5 rounded border font-medium',
        size === 'sm' ? 'px-2 py-0.5 text-xs' : 'px-2.5 py-1 text-sm',
        variantStyles[variant],
        className
      )}
    >
      {dot && (
        <span
          className={cn('h-1.5 w-1.5 rounded-full shrink-0', dotColors[variant])}
          aria-hidden
        />
      )}
      {label}
    </span>
  )
}
