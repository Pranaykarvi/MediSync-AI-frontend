'use client'

import { cn } from '@/lib/utils'

export interface PageHeaderProps {
  title: string
  subtitle?: string
  eyebrow?: string
  actions?: React.ReactNode
  className?: string
}

export function PageHeader({
  title,
  subtitle,
  eyebrow,
  actions,
  className,
}: PageHeaderProps) {
  return (
    <div className={cn('mb-8', className)}>
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div className="min-w-0">
          {eyebrow && (
            <div className="mb-3 flex items-center gap-2.5">
              <span className="block h-px w-5 rounded-full bg-primary/70" aria-hidden />
              <p className="text-[10px] font-bold uppercase tracking-[0.22em] text-primary">
                {eyebrow}
              </p>
            </div>
          )}
          <h1 className="text-[1.625rem] font-bold leading-tight tracking-tight text-text-primary">
            {title}
          </h1>
          {subtitle && (
            <p className="mt-1.5 max-w-2xl text-sm leading-relaxed text-text-secondary">
              {subtitle}
            </p>
          )}
        </div>
        {actions && (
          <div className="flex shrink-0 flex-wrap items-center gap-2">{actions}</div>
        )}
      </div>
    </div>
  )
}
