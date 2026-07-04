'use client'

import { LineChart, Line, ResponsiveContainer } from 'recharts'
import { cn } from '@/lib/utils/cn'

interface LabTrendSparklineProps {
  data: number[]
  color?: string
  className?: string
  label?: string
}

export function LabTrendSparkline({
  data,
  color = 'var(--color-accent)',
  className,
  label = 'Lab trend',
}: LabTrendSparklineProps) {
  const chartData = data.map((value, index) => ({ index, value }))

  return (
    <div
      className={cn('h-8 w-24', className)}
      role="img"
      aria-label={label}
    >
      <ResponsiveContainer width="100%" height="100%">
        <LineChart data={chartData}>
          <Line
            type="monotone"
            dataKey="value"
            stroke={color}
            strokeWidth={1.5}
            dot={false}
            isAnimationActive={false}
          />
        </LineChart>
      </ResponsiveContainer>
    </div>
  )
}
