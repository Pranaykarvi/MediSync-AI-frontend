'use client'

import { TrendingDown, TrendingUp, Minus } from 'lucide-react'
import { cn } from '@/lib/utils/cn'
import { MonoValue } from '@/components/ui/MonoValue'
import type { RiskScores } from '@/types/case'

interface RiskScorePanelProps {
  scores: RiskScores
  trends?: {
    deterioration24h?: 'up' | 'down' | 'stable'
    readmission30d?: 'up' | 'down' | 'stable'
    icuEscalation?: 'up' | 'down' | 'stable'
  }
  className?: string
}

const ITEMS: {
  key: keyof RiskScores
  label: string
  description: string
}[] = [
  { key: 'deterioration24h', label: 'Deterioration', description: '24h risk' },
  { key: 'readmission30d', label: 'Readmission', description: '30-day risk' },
  { key: 'icuEscalation', label: 'ICU Escalation', description: 'Escalation risk' },
]

function riskLevel(value: number): 'danger' | 'warning' | 'success' {
  if (value >= 70) return 'danger'
  if (value >= 40) return 'warning'
  return 'success'
}

function TrendIcon({ trend }: { trend?: 'up' | 'down' | 'stable' }) {
  if (trend === 'up') return <TrendingUp className="h-3.5 w-3.5 text-secondary" aria-label="Trending up" />
  if (trend === 'down') return <TrendingDown className="h-3.5 w-3.5 text-secondary" aria-label="Trending down" />
  return <Minus className="h-3.5 w-3.5 text-tertiary" aria-label="Stable" />
}

export function RiskScorePanel({ scores, trends, className }: RiskScorePanelProps) {
  return (
    <div
      className={cn('grid grid-cols-1 sm:grid-cols-3 gap-3', className)}
      role="group"
      aria-label="Risk scores"
    >
      {ITEMS.map(({ key, label, description }) => {
        const value = Math.round(scores[key] * (scores[key] <= 1 ? 100 : 1))
        const level = riskLevel(value)
        return (
          <div
            key={key}
            className="rounded-xl border border-border-primary bg-surface-secondary p-3"
          >
            <div className="flex items-center justify-between mb-2">
              <span className="text-xs text-tertiary">{description}</span>
              <TrendIcon trend={trends?.[key]} />
            </div>
            <div className="flex items-center gap-2">
              <span
                className={cn(
                  'h-2 w-2 shrink-0 rounded-full',
                  level === 'danger' && 'bg-danger',
                  level === 'warning' && 'bg-warning',
                  level === 'success' && 'bg-success'
                )}
                aria-hidden
              />
              <MonoValue size="2xl" className="font-semibold text-foreground">
                {value}%
              </MonoValue>
            </div>
            <p className="text-sm text-secondary mt-1">{label}</p>
            <div className="mt-2 h-1.5 rounded-full bg-background overflow-hidden">
              <div
                className="h-full rounded-full bg-foreground transition-all duration-500"
                style={{ width: `${value}%` }}
                aria-hidden
              />
            </div>
          </div>
        )
      })}
    </div>
  )
}
