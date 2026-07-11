'use client'

import { useMemo } from 'react'
import { cn } from '@/lib/utils/cn'
import type { CaseVolumeDataPoint } from '@/types/analytics'

interface CaseVolumeHeatmapProps {
  data: CaseVolumeDataPoint[]
  className?: string
}

function intensityColor(count: number, max: number): string {
  if (max === 0) return 'var(--surface-secondary)'
  const ratio = count / max
  if (ratio >= 0.8) return 'var(--foreground)'
  if (ratio >= 0.6) return 'color-mix(in srgb, var(--foreground) 58%, var(--background))'
  if (ratio >= 0.4) return 'color-mix(in srgb, var(--foreground) 38%, var(--background))'
  if (ratio >= 0.2) return 'color-mix(in srgb, var(--foreground) 20%, var(--background))'
  if (ratio > 0) return 'color-mix(in srgb, var(--foreground) 8%, var(--background))'
  return 'var(--surface-secondary)'
}

export function CaseVolumeHeatmap({ data, className }: CaseVolumeHeatmapProps) {
  const { dates, max, grid } = useMemo(() => {
    const dates = [...new Set(data.map((d) => d.date))].sort()
    const max = Math.max(...data.map((d) => d.count), 1)
    const grid = new Map(data.map((d) => [`${d.date}-${d.hour}`, d.count]))
    return { dates, max, grid }
  }, [data])

  const hours = Array.from({ length: 24 }, (_, i) => i)

  return (
    <div
      className={cn('overflow-x-auto', className)}
      role="img"
      aria-label="Case volume heatmap by day and hour"
    >
      <div className="min-w-[640px]">
        <div className="grid gap-0.5" style={{ gridTemplateColumns: `64px repeat(24, minmax(0, 1fr))` }}>
          <div />
          {hours.map((h) => (
            <div key={h} className="text-center text-[10px] text-tertiary py-1">
              {h}
            </div>
          ))}
          {dates.map((date) => (
            <div key={date} className="contents">
              <div className="text-xs text-tertiary flex items-center pr-2">
                {date.slice(5)}
              </div>
              {hours.map((hour) => {
                const count = grid.get(`${date}-${hour}`) ?? 0
                return (
                  <div
                    key={`${date}-${hour}`}
                    title={`${date} ${hour}:00 — ${count} cases`}
                    aria-label={`${date} hour ${hour}: ${count} cases`}
                    className="aspect-square rounded-sm"
                    style={{ backgroundColor: intensityColor(count, max) }}
                  />
                )
              })}
            </div>
          ))}
        </div>
        <div className="mt-3 flex items-center gap-2 text-xs text-tertiary">
          <span>Low</span>
          <div className="flex gap-0.5">
            {[0.1, 0.3, 0.5, 0.7, 0.9].map((r) => (
              <div
                key={r}
                className="h-3 w-4 rounded-sm"
                style={{ backgroundColor: intensityColor(r * max, max) }}
              />
            ))}
          </div>
          <span>High</span>
        </div>
      </div>
    </div>
  )
}
