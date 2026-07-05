'use client'

import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { ChevronDown, ChevronUp } from 'lucide-react'
import { cn } from '@/lib/utils'
import { MonoValue } from '@/components/ui/MonoValue'
import { StatusBadge } from '@/components/ui/StatusBadge'
import { AGENT_META } from '@/types/agent'
import type { AgentOutput, AgentStatus } from '@/types/agent'

export interface AgentCardProps {
  output: AgentOutput
  className?: string
  defaultExpanded?: boolean
}

const statusConfig: Record<
  AgentStatus,
  { label: string; variant: 'muted' | 'info' | 'success' | 'danger' }
> = {
  idle: { label: 'Idle', variant: 'muted' },
  queued: { label: 'Queued', variant: 'muted' },
  running: { label: 'Running', variant: 'info' },
  complete: { label: 'Complete', variant: 'success' },
  error: { label: 'Error', variant: 'danger' },
}

export function AgentCard({
  output,
  className,
  defaultExpanded = false,
}: AgentCardProps) {
  const [isExpanded, setIsExpanded] = useState(defaultExpanded)
  const meta = AGENT_META[output.agentId]
  const status = statusConfig[output.status]
  const hasDetails =
    Boolean(output.summary) ||
    output.sourcesUsed.length > 0 ||
    Boolean(output.errorMessage)

  return (
    <article
      className={cn(
        'rounded-lg border border-border bg-bg-surface overflow-hidden shadow-card',
        className
      )}
      style={{
        borderLeftWidth: 3,
        borderLeftColor: meta.color,
      }}
    >
      <div className="flex items-center gap-3 p-3">
        <div
          className="h-2 w-2 rounded-full shrink-0"
          style={{ backgroundColor: meta.color }}
          aria-hidden
        />

        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 flex-wrap">
            <span className="text-xs font-semibold text-text-primary">
              {meta.name}
            </span>
            <StatusBadge
              label={status.label}
              variant={status.variant}
              size="sm"
              dot
            />
          </div>

          {output.summary && output.status === 'complete' && !isExpanded && (
            <p className="mt-0.5 text-xs text-text-secondary line-clamp-2">
              {output.summary}
            </p>
          )}

          {output.status === 'error' && output.errorMessage && (
            <p className="mt-0.5 text-xs text-danger line-clamp-2">
              {output.errorMessage}
            </p>
          )}
        </div>

        <div className="flex items-center gap-3 shrink-0">
          {output.status === 'complete' && (
            <MonoValue
              size="xs"
              color="primary"
              className="font-bold"
              style={{ color: meta.color }}
            >
              {output.confidence <= 1 ? Math.round(output.confidence * 100) : Math.round(output.confidence)}%
            </MonoValue>
          )}

          {output.durationMs !== undefined && output.status === 'complete' && (
            <MonoValue size="xs" color="muted">
              {output.durationMs >= 1000
                ? `${(output.durationMs / 1000).toFixed(1)}s`
                : `${output.durationMs}ms`}
            </MonoValue>
          )}

          {hasDetails && (
            <button
              type="button"
              onClick={() => setIsExpanded((prev) => !prev)}
              className="text-text-muted hover:text-text-secondary transition-colors duration-fast"
              aria-label={isExpanded ? 'Collapse agent output' : 'Expand agent output'}
              aria-expanded={isExpanded}
            >
              {isExpanded ? (
                <ChevronUp className="h-3.5 w-3.5" />
              ) : (
                <ChevronDown className="h-3.5 w-3.5" />
              )}
            </button>
          )}
        </div>
      </div>

      <AnimatePresence initial={false}>
        {isExpanded && hasDetails && (
          <motion.div
            key="details"
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.2, ease: 'easeInOut' }}
            className="overflow-hidden"
          >
            <div className="border-t border-border-subtle px-3 py-2 bg-bg-base">
              {output.summary && (
                <p className="text-xs text-text-secondary leading-relaxed">
                  {output.summary}
                </p>
              )}

              {output.sourcesUsed.length > 0 && (
                <div className="mt-2 flex flex-wrap gap-1">
                  {output.sourcesUsed.map((source) => (
                    <span
                      key={source}
                      className="rounded px-1.5 py-0.5 text-xs bg-bg-elevated text-text-muted border border-border-subtle"
                    >
                      {source}
                    </span>
                  ))}
                </div>
              )}

              {output.errorMessage && output.status === 'error' && (
                <p className="text-xs text-danger mt-2">{output.errorMessage}</p>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </article>
  )
}
