'use client'

import { cn } from '@/lib/utils/cn'
import { MonoValue } from '@/components/ui/mono-value'

interface ConfidenceGaugeProps {
  value: number
  size?: 'sm' | 'md' | 'lg'
  label?: string
  className?: string
}

function getConfidenceColor(value: number): string {
  if (value >= 80) return 'var(--success)'
  if (value >= 60) return 'var(--warning)'
  if (value >= 40) return 'var(--agent-imaging)'
  return 'var(--danger)'
}

export function ConfidenceGauge({ value, size = 'md', label, className }: ConfidenceGaugeProps) {
  const color = getConfidenceColor(value)
  const configs = {
    sm: { svgSize: 64, r: 24, strokeWidth: 4, fontSize: 'xs' as const },
    md: { svgSize: 88, r: 34, strokeWidth: 5, fontSize: 'sm' as const },
    lg: { svgSize: 120, r: 48, strokeWidth: 6, fontSize: 'base' as const },
  }
  const { svgSize, r, strokeWidth, fontSize } = configs[size]
  const circumference = 2 * Math.PI * r
  const progress = (value / 100) * circumference
  const center = svgSize / 2

  return (
    <div className={cn('flex flex-col items-center gap-1', className)}>
      <div className="relative" style={{ width: svgSize, height: svgSize }}>
        <svg width={svgSize} height={svgSize} className="-rotate-90">
          {/* Background track */}
          <circle
            cx={center}
            cy={center}
            r={r}
            fill="none"
            stroke="var(--color-border)"
            strokeWidth={strokeWidth}
          />
          {/* Progress arc */}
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
            style={{ transition: 'stroke-dashoffset 0.5s ease, stroke 0.3s ease' }}
          />
        </svg>
        {/* Center value */}
        <div className="absolute inset-0 flex items-center justify-center">
          <MonoValue size={fontSize} className="font-bold" style={{ color }}>
            {value.toFixed(0)}%
          </MonoValue>
        </div>
      </div>
      {label && (
        <span className="text-xs text-[var(--color-text-muted)] text-center">{label}</span>
      )}
    </div>
  )
}
