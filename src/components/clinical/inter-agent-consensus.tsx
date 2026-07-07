'use client'

import { cn } from '@/lib/utils/cn'
import { MonoValue } from '@/components/ui/mono-value'

interface InterAgentConsensusProps {
  agreement: number
  label?: string
  className?: string
  agentCount?: number
}

function agreementColor(value: number): string {
  if (value >= 80) return 'var(--color-success)'
  if (value >= 60) return 'var(--color-accent)'
  if (value >= 40) return 'var(--color-warning)'
  return 'var(--color-danger)'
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
  const color = agreementColor(pct)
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
        <span className="text-[10px] uppercase tracking-widest text-text-muted">{label}</span>
        <div className="flex items-baseline gap-1">
          <MonoValue size="sm" className="text-lg font-bold tabular-nums leading-none" style={{ color }}>
            {pct}%
          </MonoValue>
        </div>
      </div>

      <div className="h-1.5 w-full rounded-full bg-bg-base overflow-hidden">
        <div
          className="h-full rounded-full transition-all duration-500"
          style={{ width: `${pct}%`, backgroundColor: color }}
          aria-hidden
        />
      </div>

      <div className="flex items-center justify-between">
        <span className="text-[10px] text-text-muted">{agreementLabel(pct)}</span>
        <span className="text-[10px] text-text-disabled">
          {agreedCount}/{agentCount} agents
        </span>
      </div>
    </div>
  )
}
