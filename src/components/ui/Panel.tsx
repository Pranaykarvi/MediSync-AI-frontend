import { cn } from '@/lib/utils'

export function Panel({
  className,
  children,
  ...props
}: React.HTMLAttributes<HTMLDivElement>) {
  return (
    <div
      className={cn(
        'overflow-hidden rounded-xl border border-border-subtle bg-bg-surface shadow-card',
        className
      )}
      style={{ boxShadow: 'var(--shadow-card), inset 0 1px 0 rgba(255,255,255,0.025)' }}
      {...props}
    >
      {children}
    </div>
  )
}

export function PanelHeader({
  title,
  description,
  actions,
  className,
}: {
  title: string
  description?: string
  actions?: React.ReactNode
  className?: string
}) {
  return (
    <div
      className={cn(
        'flex items-center justify-between gap-4 border-b border-border-subtle px-6 py-4',
        'bg-gradient-to-b from-bg-elevated/60 to-transparent',
        className
      )}
    >
      <div className="min-w-0">
        <h2 className="text-sm font-semibold tracking-tight text-text-primary">{title}</h2>
        {description && (
          <p className="mt-0.5 text-xs text-text-muted">{description}</p>
        )}
      </div>
      {actions && <div className="shrink-0">{actions}</div>}
    </div>
  )
}

export function PanelBody({
  className,
  children,
  noPadding,
}: {
  className?: string
  children: React.ReactNode
  noPadding?: boolean
}) {
  return (
    <div className={cn(!noPadding && 'p-6', className)}>{children}</div>
  )
}
