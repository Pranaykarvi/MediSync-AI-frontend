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
        'flex items-start gap-3 rounded-card border border-danger/40 bg-danger-muted p-4',
        className
      )}
    >
      <AlertTriangle className="h-5 w-5 text-danger shrink-0 mt-0.5" aria-hidden />
      <div className="min-w-0 flex-1">
        <p className="text-sm font-semibold text-danger">{title}</p>
        <p className="text-sm text-text-secondary mt-0.5">{message}</p>
        {actionLabel && onAction && (
          <button
            type="button"
            onClick={onAction}
            aria-label={actionLabel}
            className="mt-2 rounded-compact bg-danger px-3 py-1.5 text-xs font-medium text-text-primary hover:bg-danger/90 transition-colors"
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
          className="text-text-muted hover:text-text-primary transition-colors"
        >
          <X className="h-4 w-4" aria-hidden />
        </button>
      )}
    </div>
  )
}
