'use client'

import { cn } from '@/lib/utils'
import { AGENT_META, AGENT_IDS, type AgentId, type AgentStatus } from '@/types/agent'

export interface AgentStatusDotsProps {
  agentStatuses?: Partial<Record<AgentId, AgentStatus>>
  className?: string
}

function statusLabel(status?: AgentStatus): string {
  if (!status || status === 'idle') return 'Idle'
  if (status === 'queued') return 'Queued'
  if (status === 'running') return 'Running'
  if (status === 'complete') return 'Complete'
  return 'Error'
}

export function AgentStatusDots({ agentStatuses, className }: AgentStatusDotsProps) {
  return (
    <div
      className={cn('flex items-center gap-1.5', className)}
      role="group"
      aria-label="Agent pipeline status"
    >
      {AGENT_IDS.map((id) => {
        const status = agentStatuses?.[id]
        const meta = AGENT_META[id]
        const isRunning = status === 'running'
        const isError = status === 'error'
        const isActive = status === 'running' || status === 'complete'

        return (
          <div
            key={id}
            className="relative flex items-center justify-center"
            title={`${meta.shortName}: ${statusLabel(status)}`}
          >
            <div
              className="h-2 w-2 rounded-full transition-all duration-300"
              style={{
                backgroundColor: isError
                  ? 'var(--danger)'
                  : isActive
                    ? meta.hexColor
                    : 'var(--border-strong)',
                opacity: isActive ? 1 : isError ? 1 : 0.3,
                boxShadow: isRunning
                  ? `0 0 0 2px var(--bg-surface), 0 0 0 3.5px ${meta.hexColor}80`
                  : 'none',
              }}
              aria-hidden
            />
          </div>
        )
      })}
    </div>
  )
}
