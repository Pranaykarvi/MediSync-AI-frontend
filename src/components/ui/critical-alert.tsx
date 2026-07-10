'use client'

import { AlertTriangle, X } from 'lucide-react'
import { cn } from '@/lib/utils/cn'

interface CriticalAlertProps {
  title: string
  message: string
  actionLabel?: string
  onAction?: () => void
  onDismiss?: () => void
  className?: string
}

export function CriticalAlert({
  title,
  message,
  actionLabel,
  onAction,
  onDismiss,
  className,
}: CriticalAlertProps) {
  return (
    <div
      role="alert"
      aria-live="assertive"
      className={cn(
        'flex items-start gap-3 rounded-xl border border-danger/40 border-l-[3px] border-l-danger bg-background p-4',
        className
      )}
    >
      <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0 text-danger" aria-hidden />
      <div className="min-w-0 flex-1">
        <p className="text-sm font-semibold text-danger">{title}</p>
        <p className="mt-0.5 text-sm text-secondary">{message}</p>
        {actionLabel && onAction && (
          <button
            type="button"
            onClick={onAction}
            aria-label={actionLabel}
            className="mt-2 rounded-lg border border-danger/40 bg-background px-3 py-1.5 text-xs font-medium text-danger transition-colors hover:border-danger"
          >
            {actionLabel}
          </button>
        )}
      </div>
      {onDismiss && (
        <button
          type="button"
          onClick={onDismiss}
          aria-label="Dismiss alert"
          className="text-tertiary transition-colors hover:text-foreground"
        >
          <X className="h-4 w-4" aria-hidden />
        </button>
      )}
    </div>
  )
}
