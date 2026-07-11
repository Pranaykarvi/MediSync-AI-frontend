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
  const chartData = [...data]
    .sort((a, b) => b.disagreementRate - a.disagreementRate)
    .map((d) => ({
      department: d.department,
      disagreement: Math.round(d.disagreementRate * 100),
      totalCases: d.totalCases,
    }))

  return (
    <div
      className={cn('h-64 w-full', className)}
      role="img"
      aria-label="Agent disagreement rates by department"
    >
      <ResponsiveContainer width="100%" height="100%">
        <BarChart
          data={chartData}
          layout="vertical"
          margin={{ top: 4, right: 16, left: 8, bottom: 0 }}
          barCategoryGap="28%"
        >
          <CartesianGrid stroke="var(--border-secondary)" strokeDasharray="3 3" horizontal={false} />
          <XAxis
            type="number"
            domain={[0, 'dataMax + 4']}
            tick={{ fill: 'var(--text-tertiary)', fontSize: 11, fontFamily: 'var(--font-mono)' }}
            axisLine={false}
            tickLine={false}
            tickFormatter={(v) => `${v}%`}
          />
          <YAxis
            type="category"
            dataKey="department"
            width={110}
            tick={{ fill: 'var(--text-secondary)', fontSize: 12 }}
            axisLine={false}
            tickLine={false}
          />
          <Tooltip
            cursor={{ fill: 'var(--surface-secondary)', opacity: 0.4 }}
            contentStyle={{
              background: 'var(--background)',
              border: '1px solid var(--border-secondary)',
              borderRadius: 8,
              fontSize: 12,
              boxShadow: '0 2px 8px rgba(0,0,0,0.06)',
            }}
            formatter={(value: number) => [`${value}%`, 'Disagreement']}
          />
          <Bar
            dataKey="disagreement"
            fill="var(--foreground)"
            radius={[0, 4, 4, 0]}
            maxBarSize={18}
          />
        </BarChart>
      </ResponsiveContainer>
    </div>
  )
}
