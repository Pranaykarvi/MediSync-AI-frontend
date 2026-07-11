'use client'

import { cn } from '@/lib/utils/cn'
import { MonoValue } from '@/components/ui/MonoValue'

interface TimelineEvent {
  id: string
  timestamp: string
  type: 'case_opened' | 'vitals' | 'lab' | 'diagnosis' | 'prescription' | 'note' | 'pipeline' | 'alert' | 'consult'
  title: string
  description?: string
  actor?: string
  metadata?: Record<string, string>
}

interface HealthTimelineProps {
  events: TimelineEvent[]
  className?: string
}

const eventConfig: Record<TimelineEvent['type'], { color: string }> = {
  case_opened:  { color: 'var(--foreground)' },
  vitals:       { color: 'var(--agent-lab)' },
  lab:          { color: 'var(--success)' },
  diagnosis:    { color: 'var(--agent-nlp)' },
  prescription: { color: 'var(--warning)' },
  note:         { color: 'var(--text-secondary)' },
  pipeline:     { color: 'var(--foreground)' },
  alert:        { color: 'var(--danger)' },
  consult:      { color: 'var(--agent-evidence)' },
}

export function HealthTimeline({ events, className }: HealthTimelineProps) {
  return (
    <div className={cn('relative', className)}>
      <div className="absolute left-5 top-2 bottom-2 w-px bg-border-secondary" aria-hidden />

      <ol className="space-y-4" aria-label="Clinical timeline">
        {events.map((event) => {
          const { color } = eventConfig[event.type]
          return (
            <li key={event.id} className="relative flex gap-4 pl-12">
              <span
                className="absolute top-2 h-2 w-2 -translate-x-1/2 rounded-full"
                style={{ backgroundColor: color, left: '1.25rem' }}
                aria-hidden
              />

              <div className="flex-1 min-w-0 pt-0.5">
                <div className="flex flex-wrap items-baseline gap-2 mb-0.5">
                  <span className="text-sm font-medium text-foreground">{event.title}</span>
                  {event.actor && (
                    <span className="text-xs text-tertiary">by {event.actor}</span>
                  )}
                </div>
                {event.description && (
                  <p className="text-sm text-secondary">{event.description}</p>
                )}
                {event.metadata && Object.keys(event.metadata).length > 0 && (
                  <div className="mt-1 flex flex-wrap gap-2">
                    {Object.entries(event.metadata).map(([k, v]) => (
                      <span key={k} className="text-xs text-tertiary">
                        <span className="text-tertiary">{k}:</span> {v}
                      </span>
                    ))}
                  </div>
                )}
                <MonoValue size="xs" className="mt-1 text-tertiary block">
                  {event.timestamp}
                </MonoValue>
              </div>
            </li>
          )
        })}
      </ol>
    </div>
  )
}
