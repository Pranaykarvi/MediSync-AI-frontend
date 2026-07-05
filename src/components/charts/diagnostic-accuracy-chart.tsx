'use client'

import {
  AreaChart,
  Area,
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

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']

function formatTick(date: string): string {
  // "2026-07-05" → "Jul 5"
  const [, m, d] = date.split('-')
  return `${MONTHS[Number(m) - 1]} ${Number(d)}`
}

export function DiagnosticAccuracyChart({ data, className }: DiagnosticAccuracyChartProps) {
  const chartData = data.map((d) => ({
    ...d,
    accuracyPct: Math.round(d.top1Accuracy * 100),
    top3Pct: Math.round(d.top3Accuracy * 100),
    label: formatTick(d.date),
  }))

  return (
    <div className={cn('w-full', className)} role="img" aria-label="Diagnostic accuracy over time">
      <ResponsiveContainer width="100%" height={240}>
        <AreaChart data={chartData} margin={{ top: 8, right: 8, left: 0, bottom: 0 }}>
          <defs>
            <linearGradient id="grad-top1" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="var(--color-primary)" stopOpacity={0.22} />
              <stop offset="100%" stopColor="var(--color-primary)" stopOpacity={0} />
            </linearGradient>
          </defs>
          <CartesianGrid stroke="var(--color-border-subtle)" strokeDasharray="3 3" vertical={false} />
          <XAxis
            dataKey="label"
            tick={{ fill: 'var(--color-text-muted)', fontSize: 11, fontFamily: 'var(--font-mono)' }}
            axisLine={false}
            tickLine={false}
            minTickGap={48}
            tickMargin={8}
          />
          <YAxis
            domain={[50, 100]}
            width={44}
            tick={{ fill: 'var(--color-text-muted)', fontSize: 11, fontFamily: 'var(--font-mono)' }}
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
              boxShadow: 'var(--shadow-elevated)',
            }}
            labelStyle={{ color: 'var(--color-text-secondary)' }}
            formatter={(value: number, name: string) => [
              `${value}%`,
              name === 'accuracyPct' ? 'Top-1 accuracy' : 'Top-3 accuracy',
            ]}
          />
          <Area
            type="monotone"
            dataKey="top3Pct"
            stroke="var(--color-accent)"
            strokeWidth={1.5}
            strokeDasharray="4 4"
            fill="none"
            dot={false}
            activeDot={{ r: 3, fill: 'var(--color-accent)', strokeWidth: 0 }}
          />
          <Area
            type="monotone"
            dataKey="accuracyPct"
            stroke="var(--color-primary)"
            strokeWidth={2}
            fill="url(#grad-top1)"
            dot={false}
            activeDot={{ r: 4, fill: 'var(--color-primary)', strokeWidth: 0 }}
          />
        </AreaChart>
      </ResponsiveContainer>
      <div className="mt-2 flex items-center justify-center gap-6 text-[11px] text-text-muted">
        <span className="inline-flex items-center gap-1.5">
          <span className="h-0.5 w-4 rounded-full bg-primary" aria-hidden /> Top-1 accuracy
        </span>
        <span className="inline-flex items-center gap-1.5">
          <span className="h-0.5 w-4 rounded-full bg-accent opacity-70" aria-hidden /> Top-3 accuracy
        </span>
      </div>
    </div>
  )
}
