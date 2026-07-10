'use client'

import {
  Activity,
  AlertCircle,
  Brain,
  ClipboardList,
  Cpu,
  FileText,
  FlaskConical,
  Pill,
  Stethoscope,
  type LucideIcon,
} from 'lucide-react'
import { cn } from '@/lib/utils/cn'
import { MonoValue } from '@/components/ui/mono-value'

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

const eventConfig: Record<TimelineEvent['type'], { color: string; Icon: LucideIcon }> = {
  case_opened:  { color: 'var(--foreground)',       Icon: ClipboardList },
  vitals:       { color: 'var(--agent-lab)',        Icon: Activity },
  lab:          { color: 'var(--success)',          Icon: FlaskConical },
  diagnosis:    { color: 'var(--agent-nlp)',        Icon: Brain },
  prescription: { color: 'var(--warning)',          Icon: Pill },
  note:         { color: 'var(--text-secondary)',   Icon: FileText },
  pipeline:     { color: 'var(--foreground)',       Icon: Cpu },
  alert:        { color: 'var(--danger)',           Icon: AlertCircle },
  consult:      { color: 'var(--agent-evidence)',   Icon: Stethoscope },
}

export function HealthTimeline({ events, className }: HealthTimelineProps) {
  return (
    <div className={cn('relative', className)}>
      <div className="absolute left-5 top-2 bottom-2 w-px bg-border-secondary" aria-hidden />

      <ol className="space-y-4" aria-label="Clinical timeline">
        {events.map((event) => {
          const { color, Icon } = eventConfig[event.type]
          return (
            <li key={event.id} className="relative flex gap-4 pl-12">
              <div
                className="absolute top-1 flex h-5 w-5 -translate-x-1/2 items-center justify-center rounded-full border-2 bg-background"
                style={{ borderColor: color, left: '1.25rem' }}
                aria-hidden
              >
                <Icon className="h-2.5 w-2.5" style={{ color }} strokeWidth={2.5} />
              </div>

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
                        <span className="text-border-secondary">{k}:</span> {v}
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
