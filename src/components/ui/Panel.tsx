import { cn } from '@/lib/utils'

export function Panel({
  className,
  children,
  ...props
}: React.HTMLAttributes<HTMLDivElement>) {
  return (
    <div
      className={cn(
        'overflow-hidden rounded-xl border border-border-primary bg-background',
        className
      )}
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
        'flex items-center justify-between gap-4 border-b border-border-secondary px-6 py-4',
        className
      )}
    >
      <div className="min-w-0">
        <h2 className="font-display text-sm font-semibold tracking-tight text-foreground">{title}</h2>
        {description && (
          <p className="mt-0.5 text-xs text-tertiary">{description}</p>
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
