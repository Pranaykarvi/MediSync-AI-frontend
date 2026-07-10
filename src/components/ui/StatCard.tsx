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

const variantValue = {
  default: 'default' as const,
  primary: 'default' as const,
  danger: 'danger' as const,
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
        'relative flex h-32 flex-col rounded-xl border border-border-primary bg-background p-6 transition-colors duration-fast hover:border-tertiary',
        className
      )}
    >
      <div className="flex flex-1 flex-col justify-between">
        <div className="flex items-center justify-between gap-2">
          <p className="text-[11px] font-medium uppercase tracking-[0.08em] text-tertiary leading-none">
            {label}
          </p>
          {Icon && (
            <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-border-primary bg-surface-secondary text-tertiary">
              <Icon className="h-4 w-4" aria-hidden />
            </div>
          )}
        </div>

        <MonoValue
          size="2xl"
          color={variantValue[variant]}
          className="block font-semibold leading-none tracking-tight"
        >
          {value}
        </MonoValue>

        <div className="flex h-4 items-center">
          {trend ? (
            <p
              className={cn(
                'text-xs font-medium leading-none',
                trend.positive ? 'text-success' : 'text-tertiary'
              )}
            >
              {trend.value}
            </p>
          ) : hint ? (
            <p className="truncate text-xs leading-none text-secondary">{hint}</p>
          ) : null}
        </div>
      </div>
    </div>
  )
}
