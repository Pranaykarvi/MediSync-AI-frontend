'use client'

import { AlertTriangle, CheckCircle2, HelpCircle } from 'lucide-react'
import { cn } from '@/lib/utils'
import { MonoValue } from '@/components/ui/MonoValue'
import { AGENT_META } from '@/types/agent'
import type { AgentId } from '@/types/agent'
import type { CaseConflict } from '@/types/case'

export interface DiagnosticUncertaintyIndexProps {
  agreementScore: number
  conflicts: CaseConflict[]
  pipelineComplete: boolean
  className?: string
}

type UncertaintyLevel = 'low' | 'moderate' | 'high' | 'critical'

function getComplexity(agreement: number): {
  level: UncertaintyLevel
  label: string
  description: string
} {
  if (agreement >= 80) return {
    level: 'low',
    label: 'Low Uncertainty',
    description: 'Strong agent consensus — high diagnostic confidence',
  }
  if (agreement >= 60) return {
    level: 'moderate',
    label: 'Moderate Uncertainty',
    description: 'Some agent disagreement — review conflicts below',
  }
  if (agreement >= 40) return {
    level: 'high',
    label: 'High Uncertainty',
    description: 'Significant disagreement — case requires careful review',
  }
  return {
    level: 'critical',
    label: 'Critical Uncertainty',
    description: 'Agents strongly disagree — consider specialist consultation',
  }
}

function barColor(level: UncertaintyLevel): string {
  if (level === 'low') return 'var(--success)'
  if (level === 'moderate') return 'var(--accent)'
  if (level === 'high') return 'var(--warning)'
  return 'var(--danger)'
}

export function DiagnosticUncertaintyIndex({
  agreementScore,
  conflicts,
  pipelineComplete,
  className,
}: DiagnosticUncertaintyIndexProps) {
  const { level, label, description } = getComplexity(agreementScore)
  const color = barColor(level)

  const Icon =
    level === 'low' ? CheckCircle2 : level === 'critical' ? AlertTriangle : HelpCircle

  const iconColorClass =
    level === 'low'
      ? 'text-success'
      : level === 'critical'
        ? 'text-danger'
        : level === 'high'
          ? 'text-warning'
          : 'text-accent'

  return (
    <div
      className={cn(
        'rounded-xl border border-border-subtle bg-bg-elevated p-4',
        !pipelineComplete && 'opacity-60',
        className
      )}
      role="region"
      aria-label="Diagnostic Uncertainty Index"
    >
      <div className="flex items-start justify-between gap-4">
        <div className="flex items-start gap-2.5 min-w-0">
          <Icon className={cn('h-4 w-4 shrink-0 mt-0.5', iconColorClass)} aria-hidden />
          <div className="min-w-0">
            <p className="text-[10px] font-bold uppercase tracking-widest text-text-muted">
              Diagnostic Uncertainty Index
            </p>
            <p className="mt-0.5 text-sm font-semibold text-text-primary">{label}</p>
            <p className="mt-0.5 text-xs text-text-secondary leading-snug">{description}</p>
          </div>
        </div>
        <div className="shrink-0 text-right">
          <MonoValue
            size="sm"
            className="block text-2xl font-bold leading-none tabular-nums"
            style={{ color }}
          >
            {Math.round(agreementScore)}%
          </MonoValue>
          <p className="text-[10px] uppercase tracking-widest text-text-muted mt-0.5">consensus</p>
        </div>
      </div>

      <div className="mt-3 h-1.5 rounded-full bg-bg-surface overflow-hidden">
        <div
          className="h-full rounded-full transition-all duration-500"
          style={{ width: `${Math.min(100, Math.max(0, agreementScore))}%`, backgroundColor: color }}
          aria-hidden
        />
      </div>
      <div className="mt-1 flex justify-between">
        <span className="text-[10px] text-text-disabled">0%</span>
        <span className="text-[10px] text-text-disabled">100% consensus</span>
      </div>

      {conflicts.length > 0 && (
        <div className="mt-3 space-y-1.5">
          <p className="text-[10px] font-bold uppercase tracking-widest text-text-muted">
            Conflicting Agents
          </p>
          {conflicts.slice(0, 3).map((conflict) => {
            const a1 = AGENT_META[conflict.agent1Id as AgentId]
            const a2 = AGENT_META[conflict.agent2Id as AgentId]
            return (
              <div
                key={conflict.id}
                className="flex items-center gap-2 rounded-md border border-border-subtle bg-bg-surface px-2.5 py-1.5"
              >
                <div className="flex items-center gap-1 shrink-0">
                  <span
                    className="inline-block h-1.5 w-1.5 rounded-full"
                    style={{ backgroundColor: a1?.hexColor ?? '#94A3B8' }}
                    aria-hidden
                  />
                  <span className="text-[10px] font-semibold text-text-secondary">
                    {a1?.shortName ?? conflict.agent1Id}
                  </span>
                  <span className="text-[10px] text-text-disabled">vs</span>
                  <span
                    className="inline-block h-1.5 w-1.5 rounded-full"
                    style={{ backgroundColor: a2?.hexColor ?? '#94A3B8' }}
                    aria-hidden
                  />
                  <span className="text-[10px] font-semibold text-text-secondary">
                    {a2?.shortName ?? conflict.agent2Id}
                  </span>
                </div>
                <span className="text-[10px] text-text-muted truncate">
                  {conflict.conflictType.replace(/_/g, ' ')}
                </span>
              </div>
            )
          })}
          {conflicts.length > 3 && (
            <p className="text-[10px] text-text-muted pl-0.5">
              +{conflicts.length - 3} more conflict{conflicts.length - 3 !== 1 ? 's' : ''}
            </p>
          )}
        </div>
      )}

      {!pipelineComplete && (
        <p className="mt-2 text-[10px] text-text-disabled italic">
          Uncertainty index updates after pipeline completes
        </p>
      )}
    </div>
  )
}
