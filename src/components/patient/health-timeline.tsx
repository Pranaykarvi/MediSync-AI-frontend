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
  case_opened:  { color: '#3B82F6', bg: 'bg-[#3B82F6]/10',  icon: '📋' },
  vitals:       { color: '#06B6D4', bg: 'bg-[#06B6D4]/10',  icon: '💓' },
  lab:          { color: '#10B981', bg: 'bg-[#10B981]/10',  icon: '🔬' },
  diagnosis:    { color: '#8B5CF6', bg: 'bg-[#8B5CF6]/10',  icon: '🏥' },
  prescription: { color: '#F59E0B', bg: 'bg-[#F59E0B]/10',  icon: '💊' },
  note:         { color: '#94A3B8', bg: 'bg-[#94A3B8]/10',  icon: '📝' },
  pipeline:     { color: '#3B82F6', bg: 'bg-[#3B82F6]/10',  icon: '⚙️' },
  alert:        { color: '#EF4444', bg: 'bg-[#EF4444]/10',  icon: '🔔' },
  consult:      { color: '#EC4899', bg: 'bg-[#EC4899]/10',  icon: '👨‍⚕️' },
}

export function HealthTimeline({ events, className }: HealthTimelineProps) {
  return (
    <div className={cn('relative', className)}>
      {/* Vertical line */}
      <div
        className="absolute left-5 top-2 bottom-2 w-px bg-[#1E2D45]"
        aria-hidden
      />

      <ol className="space-y-4" aria-label="Clinical timeline">
        {events.map((event, idx) => {
          const config = eventConfig[event.type]
          return (
            <li key={event.id} className="relative flex gap-4 pl-12">
              {/* Dot */}
              <div
                className={cn(
                  'absolute left-3 top-1 flex h-5 w-5 -translate-x-1/2 items-center justify-center rounded-full border-2 border-[#0A0F1E] text-xs',
                  config.bg
                )}
                style={{ borderColor: config.color, left: '1.25rem' }}
                aria-hidden
              >
                <span className="text-xs leading-none">{config.icon}</span>
              </div>

              {/* Content */}
              <div className="flex-1 min-w-0 pt-0.5">
                <div className="flex flex-wrap items-baseline gap-2 mb-0.5">
                  <span className="text-sm font-medium text-[#F1F5F9]">{event.title}</span>
                  {event.actor && (
                    <span className="text-xs text-[#475569]">by {event.actor}</span>
                  )}
                </div>
                {event.description && (
                  <p className="text-sm text-[#94A3B8]">{event.description}</p>
                )}
                {event.metadata && Object.keys(event.metadata).length > 0 && (
                  <div className="mt-1 flex flex-wrap gap-2">
                    {Object.entries(event.metadata).map(([k, v]) => (
                      <span key={k} className="text-xs text-[#475569]">
                        <span className="text-[#1E2D45]">{k}:</span> {v}
                      </span>
                    ))}
                  </div>
                )}
                <MonoValue size="xs" className="mt-1 text-[#475569] block">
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
