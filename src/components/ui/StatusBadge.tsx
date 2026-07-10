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
  /** Always show an 8px-scale status dot (Feature 1: color as dot, not fill). */
  dot?: boolean
  className?: string
}

/** Border + text + optional 8px dot — never tinted background fills. */
const variantStyles: Record<StatusBadgeVariant, string> = {
  default: 'bg-background text-secondary border-border-secondary',
  success: 'bg-background text-success border-success/40',
  warning: 'bg-background text-warning border-warning/40',
  danger: 'bg-background text-danger border-danger/40',
  info: 'bg-background text-info border-info/40',
  muted: 'bg-background text-tertiary border-border-secondary',
}

const dotColors: Record<StatusBadgeVariant, string> = {
  default: 'bg-tertiary',
  success: 'bg-success',
  warning: 'bg-warning',
  danger: 'bg-danger',
  info: 'bg-info',
  muted: 'bg-tertiary',
}

export function StatusBadge({
  label,
  variant = 'default',
  size = 'sm',
  dot = true,
  className,
}: StatusBadgeProps) {
  return (
    <span
      className={cn(
        'inline-flex items-center gap-1.5 rounded-full border font-medium',
        size === 'sm' ? 'px-2 py-0.5 text-xs' : 'px-2.5 py-1 text-sm',
        variantStyles[variant],
        className
      )}
    >
      {dot && (
        <span
          className={cn('h-2 w-2 rounded-full shrink-0', dotColors[variant])}
          aria-hidden
        />
      )}
      {label}
    </span>
  )
}
