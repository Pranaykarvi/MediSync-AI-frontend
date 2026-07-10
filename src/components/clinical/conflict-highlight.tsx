'use client'

import { useState } from 'react'
import { ChevronDown, ChevronUp, GitBranch } from 'lucide-react'
import { cn } from '@/lib/utils/cn'
import type { AgentId } from '@/types/agent'

const AGENT_COLORS: Record<AgentId, string> = {
  nlp: 'var(--color-agent-nlp)',
  hypothesis: 'var(--color-agent-hypo)',
  lab: 'var(--color-agent-lab)',
  drug: 'var(--color-agent-drug)',
  temporal: 'var(--color-agent-temporal)',
  evidence: 'var(--color-agent-evidence)',
  imaging: 'var(--color-agent-imaging)',
  epidemiological: 'var(--color-agent-epi)',
}

export interface AgentConflict {
  id: string
  agentA: AgentId
  agentALabel: string
  agentAPosition: string
  agentB: AgentId
  agentBLabel: string
  agentBPosition: string
  topic: string
  resolution?: string
}

interface ConflictHighlightProps {
  conflict: AgentConflict
  defaultOpen?: boolean
  className?: string
}

export function ConflictHighlight({
  conflict,
  defaultOpen = false,
  className,
}: ConflictHighlightProps) {
  const [open, setOpen] = useState(defaultOpen)

  return (
    <div
      className={cn(
        'rounded-card border border-warning/30 bg-surface-secondary overflow-hidden',
        className
      )}
    >
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-expanded={open}
        aria-label={`Conflict: ${conflict.topic}`}
        className="flex w-full items-center gap-3 p-3 text-left hover:bg-background/50 transition-colors"
      >
        <GitBranch className="h-4 w-4 text-warning shrink-0" aria-hidden />
        <div className="min-w-0 flex-1">
          <p className="text-sm text-foreground font-medium truncate">{conflict.topic}</p>
          <p className="text-xs text-tertiary">
            {conflict.agentALabel} vs {conflict.agentBLabel}
          </p>
        </div>
        {open ? (
          <ChevronUp className="h-4 w-4 text-tertiary shrink-0" aria-hidden />
        ) : (
          <ChevronDown className="h-4 w-4 text-tertiary shrink-0" aria-hidden />
        )}
      </button>

      {open && (
        <div className="border-t border-border-primary px-3 pb-3 pt-2 space-y-2">
          <div
            className="rounded-compact border border-border-primary bg-background p-2.5"
            style={{ borderLeftColor: AGENT_COLORS[conflict.agentA], borderLeftWidth: 3 }}
          >
            <p className="text-xs font-medium mb-1" style={{ color: AGENT_COLORS[conflict.agentA] }}>
              {conflict.agentALabel}
            </p>
            <p className="text-sm text-secondary">{conflict.agentAPosition}</p>
          </div>
          <div
            className="rounded-compact border border-border-primary bg-background p-2.5"
            style={{ borderLeftColor: AGENT_COLORS[conflict.agentB], borderLeftWidth: 3 }}
          >
            <p className="text-xs font-medium mb-1" style={{ color: AGENT_COLORS[conflict.agentB] }}>
              {conflict.agentBLabel}
            </p>
            <p className="text-sm text-secondary">{conflict.agentBPosition}</p>
          </div>
          {conflict.resolution && (
            <p className="text-xs text-tertiary pt-1">
              Resolution: {conflict.resolution}
            </p>
          )}
        </div>
      )}
    </div>
  )
}
