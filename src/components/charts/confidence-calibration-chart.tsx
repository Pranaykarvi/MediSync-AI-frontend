'use client'

import {
  ScatterChart,
  Scatter,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  ReferenceLine,
} from 'recharts'
import { cn } from '@/lib/utils/cn'
import type { CalibrationDataPoint } from '@/types/analytics'

interface ConfidenceCalibrationChartProps {
  data: CalibrationDataPoint[]
  className?: string
}

export function ConfidenceCalibrationChart({
  data,
  className,
}: ConfidenceCalibrationChartProps) {
  const chartData = data.map((d) => ({
    predicted: Math.round(d.predictedConfidence * 100),
    actual: Math.round(d.actualAccuracy * 100),
    count: d.sampleSize,
  }))

  return (
    <div
      className={cn('h-64 w-full', className)}
      role="img"
      aria-label="Confidence calibration curve — predicted versus actual"
    >
      <ResponsiveContainer width="100%" height="100%">
        <ScatterChart margin={{ top: 8, right: 8, left: 0, bottom: 0 }}>
          <CartesianGrid stroke="var(--border-secondary)" strokeDasharray="3 3" />
          <XAxis
            type="number"
            dataKey="predicted"
            name="Predicted"
            domain={[0, 100]}
            tick={{ fill: 'var(--text-tertiary)', fontSize: 11 }}
            axisLine={{ stroke: 'var(--border-secondary)' }}
            tickLine={false}
          />
          <YAxis
            type="number"
            dataKey="actual"
            name="Actual"
            domain={[0, 100]}
            tick={{ fill: 'var(--text-tertiary)', fontSize: 11 }}
            axisLine={false}
            tickLine={false}
          />
          <ReferenceLine
            segment={[
              { x: 0, y: 0 },
              { x: 100, y: 100 },
            ]}
            stroke="var(--text-tertiary)"
            strokeDasharray="4 4"
          />
          <Tooltip
            contentStyle={{
              background: 'var(--background)',
              border: '1px solid var(--border-secondary)',
              borderRadius: 8,
              fontSize: 12,
            }}
            formatter={(value: number, name: string) => [`${value}%`, name]}
          />
          <Scatter data={chartData} fill="var(--foreground)" />
        </ScatterChart>
      </ResponsiveContainer>
    </div>
  )
}
