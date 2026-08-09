'use client'

import { useState } from 'react'
import { ChevronDown, ChevronUp, GitBranch } from 'lucide-react'
import { cn } from '@/lib/utils/cn'
import { AGENT_COLORS } from '@/lib/clinical-utils'
import type { AgentId } from '@/types/agent'
import type { CaseConflict } from '@/types/case'

const AGENT_LABELS: Record<AgentId, string> = {
  nlp: 'Clinical NLP',
  hypothesis: 'Hypothesis',
  lab: 'Lab Correlation',
  drug: 'Drug Safety',
  temporal: 'Temporal History',
  evidence: 'Evidence Retrieval',
  imaging: 'Imaging Analysis',
  epidemiological: 'Epidemiological',
}

function agentLabel(id: string): string {
  return AGENT_LABELS[id as AgentId] ?? id
}

function agentColor(id: string): string {
  return AGENT_COLORS[id as AgentId] ?? 'var(--color-tertiary)'
}

interface ConflictHighlightProps {
  conflict: CaseConflict
  defaultOpen?: boolean
  className?: string
}

export function ConflictHighlight({
  conflict,
  defaultOpen = false,
  className,
}: ConflictHighlightProps) {
  const [open, setOpen] = useState(defaultOpen)
  const topic = conflict.conflictType.replace(/_/g, ' ')

  return (
    <div
      className={cn(
        'rounded-xl border border-warning/30 bg-surface-secondary overflow-hidden',
        className
      )}
    >
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-expanded={open}
        aria-label={`Conflict: ${topic}`}
        className="flex w-full items-center gap-3 p-3 text-left hover:bg-background/50 transition-colors"
      >
        <GitBranch className="h-4 w-4 text-warning shrink-0" aria-hidden />
        <div className="min-w-0 flex-1">
          <p className="text-sm text-foreground font-medium truncate capitalize">{topic}</p>
          <p className="text-xs text-tertiary">
            {agentLabel(conflict.agent1Id)} vs {agentLabel(conflict.agent2Id)}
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
            className="rounded-md border border-border-primary bg-background p-2.5"
            style={{ borderLeftColor: agentColor(conflict.agent1Id), borderLeftWidth: 3 }}
          >
            <p className="text-xs font-medium mb-1" style={{ color: agentColor(conflict.agent1Id) }}>
              {agentLabel(conflict.agent1Id)}
            </p>
            <p className="text-sm text-secondary">{conflict.agent1Claim}</p>
          </div>
          <div
            className="rounded-md border border-border-primary bg-background p-2.5"
            style={{ borderLeftColor: agentColor(conflict.agent2Id), borderLeftWidth: 3 }}
          >
            <p className="text-xs font-medium mb-1" style={{ color: agentColor(conflict.agent2Id) }}>
              {agentLabel(conflict.agent2Id)}
            </p>
            <p className="text-sm text-secondary">{conflict.agent2Claim}</p>
          </div>
          {conflict.resolution && (
            <p className="text-xs text-tertiary pt-1">Resolution: {conflict.resolution}</p>
          )}
        </div>
      )}
    </div>
  )
}
