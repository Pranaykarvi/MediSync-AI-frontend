'use client'

import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from 'recharts'
import { cn } from '@/lib/utils/cn'
import type { AgentDisagreementDataPoint } from '@/types/analytics'

interface AgentDisagreementChartProps {
  data: AgentDisagreementDataPoint[]
  className?: string
}

export function AgentDisagreementChart({ data, className }: AgentDisagreementChartProps) {
  const chartData = data.map((d) => ({
    department: d.department,
    disagreement: Math.round(d.disagreementRate * 100),
    agreement: Math.round((1 - d.disagreementRate) * 100),
    totalCases: d.totalCases,
  }))

  return (
    <div
      className={cn('h-64 w-full', className)}
      role="img"
      aria-label="Agent disagreement rates by department"
    >
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={chartData} margin={{ top: 8, right: 8, left: 0, bottom: 0 }}>
          <CartesianGrid stroke="var(--color-border)" strokeDasharray="3 3" vertical={false} />
          <XAxis
            dataKey="department"
            tick={{ fill: 'var(--color-text-muted)', fontSize: 10 }}
            axisLine={{ stroke: 'var(--color-border)' }}
            tickLine={false}
            interval={0}
            angle={-20}
            textAnchor="end"
            height={50}
          />
          <YAxis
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
            formatter={(value: number, name: string) => [
              `${value}%`,
              name === 'disagreement' ? 'Disagreement' : 'Agreement',
            ]}
          />
          <Bar dataKey="disagreement" fill="var(--color-warning)" radius={[4, 4, 0, 0]} />
        </BarChart>
      </ResponsiveContainer>
    </div>
  )
}
