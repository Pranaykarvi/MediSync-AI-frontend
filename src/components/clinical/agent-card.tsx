'use client'

import { useState } from 'react'
import { cn } from '@/lib/utils/cn'
import { MonoValue } from '@/components/ui/mono-value'
import { ChevronDown, ChevronUp, CheckCircle, Clock, Loader2, AlertCircle } from 'lucide-react'
import type { AgentId } from '@/types/agent'

const AGENT_META: Record<AgentId, { label: string; color: string }> = {
  nlp:              { label: 'NLP Extraction',     color: '#8B5CF6' },
  hypothesis:       { label: 'Hypothesis',          color: '#3B82F6' },
  lab:              { label: 'Lab Interpretation',  color: '#06B6D4' },
  drug:             { label: 'Drug Safety',         color: '#F59E0B' },
  temporal:         { label: 'Temporal Analysis',   color: '#10B981' },
  evidence:         { label: 'Evidence Retrieval',  color: '#EC4899' },
  imaging:          { label: 'Imaging',             color: '#F97316' },
  epidemiological:  { label: 'Epidemiological',     color: '#6366F1' },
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
  queued:   <Clock className="h-3.5 w-3.5 text-[#475569]" aria-hidden />,
  running:  <Loader2 className="h-3.5 w-3.5 text-[#3B82F6] animate-spin" aria-hidden />,
  complete: <CheckCircle className="h-3.5 w-3.5 text-[#10B981]" aria-hidden />,
  error:    <AlertCircle className="h-3.5 w-3.5 text-[#EF4444]" aria-hidden />,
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
        'rounded-lg border border-[#1E2D45] bg-[#1A2235] overflow-hidden',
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
            <span className="text-xs font-semibold text-[#F1F5F9]">{meta.label}</span>
            <span className="flex items-center gap-1 text-xs text-[#94A3B8]">
              {statusIcons[status]}
              {statusLabels[status]}
            </span>
          </div>
          {summary && status === 'complete' && (
            <p className="mt-0.5 text-xs text-[#94A3B8] line-clamp-2">{summary}</p>
          )}
        </div>
        <div className="flex items-center gap-3 shrink-0">
          {confidence !== undefined && status === 'complete' && (
            <MonoValue size="xs" className="font-bold" style={{ color: meta.color }}>
              {confidence.toFixed(1)}%
            </MonoValue>
          )}
          {durationMs !== undefined && status === 'complete' && (
            <MonoValue size="xs" className="text-[#475569]">
              {durationMs >= 1000 ? `${(durationMs / 1000).toFixed(1)}s` : `${durationMs}ms`}
            </MonoValue>
          )}
          {summary && (
            <button
              onClick={() => setIsExpanded((e) => !e)}
              className="text-[#475569] hover:text-[#94A3B8] transition-colors"
              aria-label={isExpanded ? 'Collapse agent output' : 'Expand agent output'}
              aria-expanded={isExpanded}
            >
              {isExpanded ? <ChevronUp className="h-3.5 w-3.5" /> : <ChevronDown className="h-3.5 w-3.5" />}
            </button>
          )}
        </div>
      </div>

      {isExpanded && summary && (
        <div className="border-t border-[#1E2D45] px-3 py-2 bg-[#111827]">
          <p className="text-xs text-[#94A3B8] leading-relaxed">{summary}</p>
          {sourcesUsed && sourcesUsed.length > 0 && (
            <div className="mt-2 flex flex-wrap gap-1">
              {sourcesUsed.map((source) => (
                <span
                  key={source}
                  className="rounded px-1.5 py-0.5 text-xs bg-[#1A2235] text-[#475569] border border-[#1E2D45]"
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
