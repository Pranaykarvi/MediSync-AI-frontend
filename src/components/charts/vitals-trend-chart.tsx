'use client'

import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Legend,
} from 'recharts'
import { cn } from '@/lib/utils/cn'
import type { Vitals } from '@/types/case'

interface VitalsTrendChartProps {
  data: Vitals[]
  metrics?: Array<
    'heartRate' | 'spo2' | 'bpSystolic' | 'bpDiastolic' | 'temperatureCelsius' | 'respiratoryRate'
  >
  className?: string
}

const METRIC_META = {
  heartRate: { label: 'HR', color: 'var(--danger)' },
  spo2: { label: 'SpO2', color: 'var(--accent)' },
  bpSystolic: { label: 'SBP', color: 'var(--primary)' },
  bpDiastolic: { label: 'DBP', color: 'var(--agent-hypothesis)' },
  temperatureCelsius: { label: 'Temp', color: 'var(--warning)' },
  respiratoryRate: { label: 'RR', color: 'var(--agent-temporal)' },
} as const

export function VitalsTrendChart({
  data,
  metrics = ['heartRate', 'spo2', 'bpSystolic'],
  className,
}: VitalsTrendChartProps) {
  const chartData = [...data]
    .sort((a, b) => new Date(a.recordedAt).getTime() - new Date(b.recordedAt).getTime())
    .map((v) => ({
      ...v,
      label: new Date(v.recordedAt).toLocaleDateString('en-IN', {
        day: '2-digit',
        month: 'short',
      }),
    }))

  return (
    <div className={cn('h-72 w-full', className)} role="img" aria-label="Vitals trend chart">
      <ResponsiveContainer width="100%" height="100%">
        <LineChart data={chartData} margin={{ top: 8, right: 8, left: 0, bottom: 0 }}>
          <CartesianGrid stroke="var(--color-border)" strokeDasharray="3 3" />
          <XAxis
            dataKey="label"
            tick={{ fill: 'var(--color-text-muted)', fontSize: 11 }}
            axisLine={{ stroke: 'var(--color-border)' }}
            tickLine={false}
          />
          <YAxis
            tick={{ fill: 'var(--color-text-muted)', fontSize: 11 }}
            axisLine={false}
            tickLine={false}
          />
          <Tooltip
            contentStyle={{
              background: 'var(--color-bg-elevated)',
              border: '1px solid var(--color-border)',
              borderRadius: 8,
              fontSize: 12,
            }}
          />
          <Legend wrapperStyle={{ fontSize: 11 }} />
          {metrics.map((metric) => (
            <Line
              key={metric}
              type="monotone"
              dataKey={metric}
              name={METRIC_META[metric].label}
              stroke={METRIC_META[metric].color}
              strokeWidth={2}
              dot={false}
              activeDot={{ r: 3 }}
            />
          ))}
        </LineChart>
      </ResponsiveContainer>
    </div>
  )
}
