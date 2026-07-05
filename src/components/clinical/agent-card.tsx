'use client'

import { useState } from 'react'
import { cn } from '@/lib/utils/cn'
import { MonoValue } from '@/components/ui/mono-value'
import { ChevronDown, ChevronUp, CheckCircle, Clock, Loader2, AlertCircle } from 'lucide-react'
import type { AgentId } from '@/types/agent'

const AGENT_META: Record<AgentId, { label: string; color: string }> = {
  nlp:              { label: 'NLP Extraction',     color: 'var(--agent-nlp)' },
  hypothesis:       { label: 'Hypothesis',          color: 'var(--agent-hypothesis)' },
  lab:              { label: 'Lab Interpretation',  color: 'var(--agent-lab)' },
  drug:             { label: 'Drug Safety',         color: 'var(--agent-drug)' },
  temporal:         { label: 'Temporal Analysis',   color: 'var(--agent-temporal)' },
  evidence:         { label: 'Evidence Retrieval',  color: 'var(--agent-evidence)' },
  imaging:          { label: 'Imaging',             color: 'var(--agent-imaging)' },
  epidemiological:  { label: 'Epidemiological',     color: 'var(--agent-epi)' },
}

interface AgentCardProps {
  agentId: AgentId
  status: 'queued' | 'running' | 'complete' | 'error'
  confidence?: number
  summary?: string
  durationMs?: number
  sourcesUsed?: string[]
  expanded?: boolean
  className?: string
}

const statusIcons = {
  queued:   <Clock className="h-3.5 w-3.5 text-text-muted" aria-hidden />,
  running:  <Loader2 className="h-3.5 w-3.5 text-primary animate-spin" aria-hidden />,
  complete: <CheckCircle className="h-3.5 w-3.5 text-success" aria-hidden />,
  error:    <AlertCircle className="h-3.5 w-3.5 text-danger" aria-hidden />,
}

const statusLabels = { queued: 'Queued', running: 'Running', complete: 'Complete', error: 'Error' }

export function AgentCard({
  agentId,
  status,
  confidence,
  summary,
  durationMs,
  sourcesUsed,
  className,
}: AgentCardProps) {
  const [isExpanded, setIsExpanded] = useState(false)
  const meta = AGENT_META[agentId]

  return (
    <div
      className={cn(
        'rounded-lg border border-border-subtle bg-bg-elevated overflow-hidden',
        className
      )}
      style={{ borderLeftColor: meta.color, borderLeftWidth: 3 }}
    >
      <div className="flex items-center gap-3 p-3">
        <div
          className="h-2 w-2 rounded-full shrink-0"
          style={{ backgroundColor: meta.color }}
          aria-hidden
        />
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2">
            <span className="text-xs font-semibold text-text-primary">{meta.label}</span>
            <span className="flex items-center gap-1 text-xs text-text-secondary">
              {statusIcons[status]}
              {statusLabels[status]}
            </span>
          </div>
          {summary && status === 'complete' && (
            <p className="mt-0.5 text-xs text-text-secondary line-clamp-2">{summary}</p>
          )}
        </div>
        <div className="flex items-center gap-3 shrink-0">
          {confidence !== undefined && status === 'complete' && (
            <MonoValue size="xs" className="font-bold" style={{ color: meta.color }}>
              {confidence <= 1 ? Math.round(confidence * 100) : Math.round(confidence)}%
            </MonoValue>
          )}
          {durationMs !== undefined && status === 'complete' && (
            <MonoValue size="xs" className="text-text-muted">
              {durationMs >= 1000 ? `${(durationMs / 1000).toFixed(1)}s` : `${durationMs}ms`}
            </MonoValue>
          )}
          {summary && (
            <button
              onClick={() => setIsExpanded((e) => !e)}
              className="text-text-muted hover:text-text-secondary transition-colors"
              aria-label={isExpanded ? 'Collapse agent output' : 'Expand agent output'}
              aria-expanded={isExpanded}
            >
              {isExpanded ? <ChevronUp className="h-3.5 w-3.5" /> : <ChevronDown className="h-3.5 w-3.5" />}
            </button>
          )}
        </div>
      </div>

      {isExpanded && summary && (
        <div className="border-t border-border-subtle px-3 py-2 bg-bg-base">
          <p className="text-xs text-text-secondary leading-relaxed">{summary}</p>
          {sourcesUsed && sourcesUsed.length > 0 && (
            <div className="mt-2 flex flex-wrap gap-1">
              {sourcesUsed.map((source) => (
                <span
                  key={source}
                  className="rounded px-1.5 py-0.5 text-xs bg-bg-elevated text-text-muted border border-border-subtle"
                >
                  {source}
                </span>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  )
}
