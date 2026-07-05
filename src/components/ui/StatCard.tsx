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

const variantCard = {
  default: 'border-border-subtle bg-bg-surface',
  primary: 'border-primary/20 bg-gradient-to-br from-primary-muted/50 to-bg-surface',
  danger:  'border-danger/20 bg-gradient-to-br from-danger-muted/50 to-bg-surface',
  success: 'border-success/20 bg-gradient-to-br from-success-muted/50 to-bg-surface',
}

const variantStrip = {
  default: 'bg-gradient-to-r from-border-subtle/60 via-border-subtle/20 to-transparent',
  primary: 'bg-gradient-to-r from-primary via-primary/60 to-transparent',
  danger:  'bg-gradient-to-r from-danger via-danger/60 to-transparent',
  success: 'bg-gradient-to-r from-success via-success/60 to-transparent',
}

const variantIcon = {
  default: 'border-border-subtle bg-bg-elevated text-text-muted',
  primary: 'border-primary/25 bg-primary-muted text-primary',
  danger:  'border-danger/25 bg-danger-muted text-danger',
  success: 'border-success/25 bg-success-muted text-success',
}

const variantValue = {
  default: 'default' as const,
  primary: 'primary' as const,
  danger:  'danger' as const,
  success: 'default' as const,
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
        'relative flex h-[120px] flex-col overflow-hidden rounded-xl border transition-all duration-fast hover:shadow-elevated',
        variantCard[variant],
        className
      )}
    >
      {/* Top accent strip */}
      <div className={cn('h-[2px] w-full shrink-0', variantStrip[variant])} aria-hidden />

      {/* Content: 3-row flex layout filling the remaining height */}
      <div className="flex flex-1 flex-col justify-between px-5 py-4">
        {/* Row 1: label + icon */}
        <div className="flex items-center justify-between gap-2">
          <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-text-muted leading-none">
            {label}
          </p>
          {Icon && (
            <div
              className={cn(
                'flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border',
                variantIcon[variant]
              )}
            >
              <Icon className="h-4 w-4" aria-hidden />
            </div>
          )}
        </div>

        {/* Row 2: value — dominant visual element */}
        <MonoValue
          size="2xl"
          color={variantValue[variant]}
          className="block font-bold leading-none tracking-tight"
        >
          {value}
        </MonoValue>

        {/* Row 3: trend or hint — always reserves space */}
        <div className="flex h-4 items-center">
          {trend ? (
            <p
              className={cn(
                'text-xs font-medium leading-none',
                trend.positive ? 'text-success' : 'text-text-muted'
              )}
            >
              {trend.value}
            </p>
          ) : hint ? (
            <p className="truncate text-xs leading-none text-text-secondary">{hint}</p>
          ) : null}
        </div>
      </div>
    </div>
  )
}
