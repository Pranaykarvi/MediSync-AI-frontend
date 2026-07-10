'use client'

import { useEffect, useState } from 'react'
import { motion } from 'framer-motion'
import { cn, formatConfidence } from '@/lib/utils'
import { MonoValue } from '@/components/ui/MonoValue'

export interface ConfidenceGaugeProps {
  value: number
  size?: 'sm' | 'md' | 'lg'
  label?: string
  className?: string
}

function getConfidenceColor(value: number): string {
  const pct = value <= 1 ? value * 100 : value
  if (pct >= 80) return 'var(--success)'
  if (pct >= 60) return 'var(--warning)'
  if (pct >= 40) return 'var(--triage-orange)'
  return 'var(--danger)'
}

const sizeConfig = {
  sm: { svgSize: 64, r: 24, strokeWidth: 4, fontSize: 'xs' as const },
  md: { svgSize: 88, r: 34, strokeWidth: 5, fontSize: 'sm' as const },
  lg: { svgSize: 120, r: 48, strokeWidth: 6, fontSize: 'md' as const },
}

export function ConfidenceGauge({
  value,
  size = 'md',
  label,
  className,
}: ConfidenceGaugeProps) {
  const { svgSize, r, strokeWidth, fontSize } = sizeConfig[size]
  const circumference = 2 * Math.PI * r
  const pct = value <= 1 ? value * 100 : value
  const progress = (pct / 100) * circumference
  const center = svgSize / 2
  const color = getConfidenceColor(value)

  const [offset, setOffset] = useState(circumference)

  useEffect(() => {
    const frame = requestAnimationFrame(() => {
      setOffset(circumference - progress)
    })
    return () => cancelAnimationFrame(frame)
  }, [circumference, progress])

  return (
    <div className={cn('flex flex-col items-center gap-1', className)}>
      <div className="relative" style={{ width: svgSize, height: svgSize }}>
        <svg width={svgSize} height={svgSize} className="-rotate-90">
          <circle
            cx={center}
            cy={center}
            r={r}
            fill="none"
            stroke="var(--border-secondary)"
            strokeWidth={strokeWidth}
          />
          <motion.circle
            cx={center}
            cy={center}
            r={r}
            fill="none"
            stroke={color}
            strokeWidth={strokeWidth}
            strokeLinecap="round"
            strokeDasharray={circumference}
            initial={{ strokeDashoffset: circumference }}
            animate={{ strokeDashoffset: offset }}
            transition={{ duration: 0.6, ease: 'easeOut' }}
          />
        </svg>
        <div className="absolute inset-0 flex items-center justify-center">
          <MonoValue
            size={fontSize}
            className="font-bold"
            style={{ color }}
          >
            {formatConfidence(value)}
          </MonoValue>
        </div>
      </div>
      {label && (
        <span className="text-xs text-tertiary text-center">{label}</span>
      )}
    </div>
  )
}
