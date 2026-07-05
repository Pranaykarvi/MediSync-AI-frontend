'use client'

import { cn } from '@/lib/utils/cn'
import { MonoValue } from '@/components/ui/mono-value'
import { StatusBadge } from '@/components/ui/status-badge'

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

const eventConfig: Record<TimelineEvent['type'], { color: string; bg: string; icon: string }> = {
  case_opened:  { color: 'var(--primary)',          bg: 'bg-primary/10',  icon: '📋' },
  vitals:       { color: 'var(--agent-lab)',         bg: 'bg-info/10',     icon: '💓' },
  lab:          { color: 'var(--success)',           bg: 'bg-success/10',  icon: '🔬' },
  diagnosis:    { color: 'var(--agent-nlp)',         bg: 'bg-accent/10',   icon: '🏥' },
  prescription: { color: 'var(--warning)',           bg: 'bg-warning/10',  icon: '💊' },
  note:         { color: 'var(--text-secondary)',    bg: 'bg-bg-hover',    icon: '📝' },
  pipeline:     { color: 'var(--primary)',           bg: 'bg-primary/10',  icon: '⚙️' },
  alert:        { color: 'var(--danger)',            bg: 'bg-danger/10',   icon: '🔔' },
  consult:      { color: 'var(--agent-evidence)',    bg: 'bg-accent/10',   icon: '👨‍⚕️' },
}

export function HealthTimeline({ events, className }: HealthTimelineProps) {
  return (
    <div className={cn('relative', className)}>
      <div
        className="absolute left-5 top-2 bottom-2 w-px bg-border-subtle"
        aria-hidden
      />

      <ol className="space-y-4" aria-label="Clinical timeline">
        {events.map((event) => {
          const config = eventConfig[event.type]
          return (
            <li key={event.id} className="relative flex gap-4 pl-12">
              <div
                className={cn(
                  'absolute top-1 flex h-5 w-5 -translate-x-1/2 items-center justify-center rounded-full border-2 border-bg-base text-xs',
                  config.bg
                )}
                style={{ borderColor: config.color, left: '1.25rem' }}
                aria-hidden
              >
                <span className="text-xs leading-none">{config.icon}</span>
              </div>

              <div className="flex-1 min-w-0 pt-0.5">
                <div className="flex flex-wrap items-baseline gap-2 mb-0.5">
                  <span className="text-sm font-medium text-text-primary">{event.title}</span>
                  {event.actor && (
                    <span className="text-xs text-text-muted">by {event.actor}</span>
                  )}
                </div>
                {event.description && (
                  <p className="text-sm text-text-secondary">{event.description}</p>
                )}
                {event.metadata && Object.keys(event.metadata).length > 0 && (
                  <div className="mt-1 flex flex-wrap gap-2">
                    {Object.entries(event.metadata).map(([k, v]) => (
                      <span key={k} className="text-xs text-text-muted">
                        <span className="text-border-subtle">{k}:</span> {v}
                      </span>
                    ))}
                  </div>
                )}
                <MonoValue size="xs" className="mt-1 text-text-muted block">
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
