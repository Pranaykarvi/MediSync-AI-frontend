'use client'

import { cn } from '@/lib/utils/cn'
import { MonoValue } from '@/components/ui/mono-value'

interface InterAgentConsensusProps {
  /** Agreement level 0–100 */
  agreement: number
  size?: 'sm' | 'md' | 'lg'
  label?: string
  className?: string
}

function agreementColor(value: number): string {
  if (value >= 80) return 'var(--color-success)'
  if (value >= 60) return 'var(--color-accent)'
  if (value >= 40) return 'var(--color-warning)'
  return 'var(--color-danger)'
}

export function InterAgentConsensus({
  agreement,
  size = 'md',
  label = 'Inter-agent agreement',
  className,
}: InterAgentConsensusProps) {
  const configs = {
    sm: { svgSize: 72, r: 28, strokeWidth: 5, fontSize: 'sm' as const },
    md: { svgSize: 100, r: 40, strokeWidth: 6, fontSize: 'lg' as const },
    lg: { svgSize: 140, r: 56, strokeWidth: 8, fontSize: '2xl' as const },
  }
  const { svgSize, r, strokeWidth, fontSize } = configs[size]
  const circumference = 2 * Math.PI * r
  const progress = (agreement / 100) * circumference
  const center = svgSize / 2
  const color = agreementColor(agreement)

  return (
    <div
      className={cn('flex flex-col items-center gap-2', className)}
      role="meter"
      aria-valuenow={agreement}
      aria-valuemin={0}
      aria-valuemax={100}
      aria-label={label}
    >
      <div className="relative" style={{ width: svgSize, height: svgSize }}>
        <svg width={svgSize} height={svgSize} className="-rotate-90" aria-hidden>
          <circle
            cx={center}
            cy={center}
            r={r}
            fill="none"
            stroke="var(--color-border)"
            strokeWidth={strokeWidth}
          />
          <circle
            cx={center}
            cy={center}
            r={r}
            fill="none"
            stroke={color}
            strokeWidth={strokeWidth}
            strokeLinecap="round"
            strokeDasharray={circumference}
            strokeDashoffset={circumference - progress}
            style={{ transition: 'stroke-dashoffset 0.6s ease' }}
          />
        </svg>
        <div className="absolute inset-0 flex flex-col items-center justify-center">
          <MonoValue size={fontSize} className="font-semibold" style={{ color }}>
            {Math.round(agreement)}%
          </MonoValue>
        </div>
      </div>
      <span className="text-xs text-text-muted text-center max-w-[10rem]">{label}</span>
    </div>
  )
}
