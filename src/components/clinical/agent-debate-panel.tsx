'use client'

import { useState } from 'react'
import { ChevronDown, ChevronUp, MessageSquare } from 'lucide-react'
import { cn } from '@/lib/utils/cn'
import { AGENT_META, type AgentId } from '@/types/agent'
import type { CaseConflict, DebateTranscriptEntry } from '@/types/case'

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

function speakerLabel(speaker: string): string {
  if (speaker === 'arbiter') return 'Orchestrator'
  const meta = AGENT_META[speaker as AgentId]
  return meta?.name ?? speaker
}

function buildSummary(conflict: CaseConflict): string {
  const a = speakerLabel(conflict.agent1Id)
  const b = speakerLabel(conflict.agent2Id)
  const topic = conflict.conflictType.replace(/_/g, ' ')
  if (conflict.resolvedByOrchestrator) {
    return `${a} and ${b} disagreed on ${topic} — resolved after one exchange`
  }
  return `${a} and ${b} disagreed on ${topic} — unresolved after one exchange`
}

function AgentDot({ agentId }: { agentId: string }) {
  if (agentId === 'arbiter') {
    return <span className="h-2 w-2 shrink-0 rounded-full bg-foreground" aria-hidden />
  }
  return (
    <span
      className="h-2 w-2 shrink-0 rounded-full"
      style={{ backgroundColor: AGENT_COLORS[agentId as AgentId] ?? 'var(--color-tertiary)' }}
      aria-hidden
    />
  )
}

interface AgentDebatePanelProps {
  conflict: CaseConflict
  defaultOpen?: boolean
  className?: string
}

export function AgentDebatePanel({
  conflict,
  defaultOpen = false,
  className,
}: AgentDebatePanelProps) {
  const [open, setOpen] = useState(defaultOpen)
  const transcript: DebateTranscriptEntry[] =
    conflict.debateTranscript ??
    [
      { speaker: conflict.agent1Id, role: 'claim', text: conflict.agent1Claim, at: '' },
      { speaker: conflict.agent2Id, role: 'claim', text: conflict.agent2Claim, at: '' },
      ...(conflict.agent1Rebuttal
        ? [{ speaker: conflict.agent1Id, role: 'rebuttal' as const, text: conflict.agent1Rebuttal, at: '' }]
        : []),
      ...(conflict.agent2Rebuttal
        ? [{ speaker: conflict.agent2Id, role: 'rebuttal' as const, text: conflict.agent2Rebuttal, at: '' }]
        : []),
      ...(conflict.resolution
        ? [{ speaker: 'arbiter', role: 'resolution' as const, text: conflict.resolution, at: '' }]
        : []),
    ]

  return (
    <div
      className={cn(
        'rounded-xl border border-border-secondary bg-surface-secondary overflow-hidden',
        className
      )}
    >
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-expanded={open}
        aria-label={`Agent debate: ${conflict.conflictType.replace(/_/g, ' ')}`}
        className="flex w-full items-center gap-3 p-3 text-left hover:bg-background/50 transition-colors"
      >
        <MessageSquare className="h-4 w-4 text-tertiary shrink-0" aria-hidden />
        <div className="min-w-0 flex-1">
          <p className="text-sm text-foreground font-medium truncate">
            Agent Debate — {conflict.conflictType.replace(/_/g, ' ')}
          </p>
          <p className="text-xs text-tertiary truncate">{buildSummary(conflict)}</p>
        </div>
        {open ? (
          <ChevronUp className="h-4 w-4 text-tertiary shrink-0" aria-hidden />
        ) : (
          <ChevronDown className="h-4 w-4 text-tertiary shrink-0" aria-hidden />
        )}
      </button>

      {open && (
        <div className="border-t border-border-secondary px-3 pb-3 pt-2 space-y-2">
          {transcript.map((entry, index) => (
            <div
              key={`${entry.speaker}-${entry.role}-${index}`}
              className="rounded-compact border border-border-primary bg-background p-2.5"
            >
              <div className="flex items-center gap-2 mb-1">
                <AgentDot agentId={entry.speaker} />
                <p className="text-xs font-medium text-secondary">
                  {speakerLabel(entry.speaker)}
                  <span className="text-tertiary font-normal">
                    {' '}
                    · {entry.role}
                  </span>
                </p>
              </div>
              <p className="text-sm text-secondary">{entry.text}</p>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
