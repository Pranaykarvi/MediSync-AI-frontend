import { cn } from '@/lib/utils'
import { MonoValue } from '@/components/ui/MonoValue'
import type { LucideIcon } from 'lucide-react'

export interface StatCardProps {
  label: string
  value: string | number
  hint?: string
  icon?: LucideIcon
  trend?: { value: string; positive?: boolean }
  variant?: 'default' | 'primary' | 'danger' | 'success'
  className?: string
}

const variantStyles = {
  default: 'border-border-subtle bg-bg-surface',
  primary: 'border-primary/25 bg-gradient-to-br from-primary-muted/80 to-bg-surface',
  danger: 'border-danger/25 bg-gradient-to-br from-[var(--danger-muted)] to-bg-surface',
  success: 'border-success/25 bg-gradient-to-br from-[var(--success-muted)] to-bg-surface',
}

export function StatCard({
  label,
  value,
  hint,
  icon: Icon,
  trend,
  variant = 'default',
  className,
}: StatCardProps) {
  return (
    <div
      className={cn(
        'stat-card group relative overflow-hidden rounded-xl border p-5 transition-all duration-fast hover:border-border-default hover:shadow-elevated',
        variantStyles[variant],
        className
      )}
    >
      <div className="pointer-events-none absolute -right-6 -top-6 h-24 w-24 rounded-full bg-primary/5 blur-2xl transition-opacity group-hover:opacity-100 opacity-0" aria-hidden />
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0 flex-1">
          <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-text-muted">
            {label}
          </p>
          <MonoValue
            size="2xl"
            color={variant === 'danger' ? 'danger' : variant === 'primary' ? 'primary' : 'default'}
            className="mt-2 block font-bold tracking-tight"
          >
            {value}
          </MonoValue>
          {hint && <p className="mt-1.5 text-xs text-text-secondary">{hint}</p>}
          {trend && (
            <p
              className={cn(
                'mt-2 text-xs font-medium',
                trend.positive ? 'text-success' : 'text-text-muted'
              )}
            >
              {trend.value}
            </p>
          )}
        </div>
        {Icon && (
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border border-border-subtle bg-bg-elevated/80 text-primary">
            <Icon className="h-5 w-5" aria-hidden />
          </div>
        )}
      </div>
    </div>
  )
}
