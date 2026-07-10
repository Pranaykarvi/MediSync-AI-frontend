'use client'

import { cn } from '@/lib/utils/cn'
import { MonoValue } from '@/components/ui/mono-value'

interface InterAgentConsensusProps {
  agreement: number
  label?: string
  className?: string
  agentCount?: number
}

function agreementLabel(value: number): string {
  if (value >= 80) return 'Strong consensus'
  if (value >= 60) return 'Moderate consensus'
  if (value >= 40) return 'Weak consensus'
  return 'Low consensus'
}

export function InterAgentConsensus({
  agreement,
  label = 'Inter-agent agreement',
  className,
  agentCount = 8,
}: InterAgentConsensusProps) {
  const pct = Math.round(Math.min(100, Math.max(0, agreement)))
  const agreedCount = Math.round((pct / 100) * agentCount)

  return (
    <div
      className={cn('space-y-2', className)}
      role="meter"
      aria-valuenow={pct}
      aria-valuemin={0}
      aria-valuemax={100}
      aria-label={label}
    >
      <div className="flex items-baseline justify-between gap-3">
        <span className="text-[11px] font-medium uppercase tracking-[0.08em] text-tertiary">{label}</span>
        <MonoValue size="sm" className="text-lg font-semibold tabular-nums leading-none text-foreground">
          {pct}%
        </MonoValue>
      </div>

      <div className="h-1.5 w-full rounded-full bg-surface-secondary overflow-hidden">
        <div
          className="h-full rounded-full bg-foreground transition-all duration-500"
          style={{ width: `${pct}%` }}
          aria-hidden
        />
      </div>

      <div className="flex items-center justify-between">
        <span className="text-xs text-tertiary">{agreementLabel(pct)}</span>
        <span className="text-xs text-tertiary">
          {agreedCount}/{agentCount} agents
        </span>
      </div>
    </div>
  )
}
