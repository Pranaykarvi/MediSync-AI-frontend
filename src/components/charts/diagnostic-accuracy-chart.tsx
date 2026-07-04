'use client'

import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from 'recharts'
import { cn } from '@/lib/utils/cn'
import type { AccuracyDataPoint } from '@/types/analytics'

interface DiagnosticAccuracyChartProps {
  data: AccuracyDataPoint[]
  className?: string
}

export function DiagnosticAccuracyChart({ data, className }: DiagnosticAccuracyChartProps) {
  const chartData = data.map((d) => ({
    ...d,
    accuracyPct: Math.round(d.top1Accuracy * 100),
    top3Pct: Math.round(d.top3Accuracy * 100),
    label: d.date.slice(5),
  }))

  return (
    <div className={cn('h-64 w-full', className)} role="img" aria-label="Diagnostic accuracy over time">
      <ResponsiveContainer width="100%" height="100%">
        <LineChart data={chartData} margin={{ top: 8, right: 8, left: 0, bottom: 0 }}>
          <CartesianGrid stroke="var(--color-border)" strokeDasharray="3 3" />
          <XAxis
            dataKey="label"
            tick={{ fill: 'var(--color-text-muted)', fontSize: 11 }}
            axisLine={{ stroke: 'var(--color-border)' }}
            tickLine={false}
            interval="preserveStartEnd"
          />
          <YAxis
            domain={[50, 100]}
            tick={{ fill: 'var(--color-text-muted)', fontSize: 11 }}
            axisLine={false}
            tickLine={false}
            tickFormatter={(v) => `${v}%`}
          />
          <Tooltip
            contentStyle={{
              background: 'var(--color-bg-elevated)',
              border: '1px solid var(--color-border)',
              borderRadius: 8,
              fontSize: 12,
            }}
            labelStyle={{ color: 'var(--color-text-secondary)' }}
            formatter={(value: number) => [`${value}%`, 'Accuracy']}
          />
          <Line
            type="monotone"
            dataKey="accuracyPct"
            stroke="var(--color-primary)"
            strokeWidth={2}
            dot={false}
            activeDot={{ r: 4, fill: 'var(--color-primary)' }}
          />
        </LineChart>
      </ResponsiveContainer>
    </div>
  )
}
