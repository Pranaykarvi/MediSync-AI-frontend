'use client'

import { PageHeader } from '@/components/layout/page-header'
import { MonoValue } from '@/components/ui/mono-value'
import { VitalsGrid } from '@/components/clinical/vitals-grid'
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

const VITALS_HISTORY = Array.from({ length: 14 }, (_, i) => {
  const date = new Date('2026-07-04')
  date.setDate(date.getDate() - (13 - i))
  return {
    date: date.toLocaleDateString('en-IN', { month: 'short', day: 'numeric' }),
    systolic: 130 + Math.round((Math.random() - 0.5) * 30),
    diastolic: 82 + Math.round((Math.random() - 0.5) * 20),
    heartRate: 78 + Math.round((Math.random() - 0.5) * 20),
    spo2: 97 + Math.round(Math.random() * 2),
    temperature: parseFloat((36.5 + Math.random() * 1.5).toFixed(1)),
  }
})

const CHART_STYLE = {
  backgroundColor: '#1A2235',
  border: '1px solid #1E2D45',
  borderRadius: 8,
  padding: 12,
}

function ChartTooltipContent({ active, payload, label }: { active?: boolean; payload?: Array<{ name: string; value: number; color: string }>; label?: string }) {
  if (!active || !payload?.length) return null
  return (
    <div className="rounded-lg border border-[#1E2D45] bg-[#0A0F1E] p-3 shadow-lg">
      <p className="text-xs text-[#475569] mb-1">{label}</p>
      {payload.map((p) => (
        <div key={p.name} className="flex items-center gap-2 text-xs">
          <span className="h-2 w-2 rounded-full" style={{ backgroundColor: p.color }} />
          <span className="text-[#94A3B8]">{p.name}:</span>
          <MonoValue size="xs" className="font-bold" style={{ color: p.color }}>
            {p.value}
          </MonoValue>
        </div>
      ))}
    </div>
  )
}

export default function PatientVitalsPage() {
  return (
    <div className="space-y-6">
      <PageHeader
        title="Vitals History"
        subtitle="Meena Krishnamurthy · 45F · Last 14 days"
      />

      {/* Latest vitals */}
      <section>
        <h2 className="text-sm font-semibold text-[#94A3B8] mb-3 uppercase tracking-wide">Latest Recorded Vitals</h2>
        <VitalsGrid
          vitals={{
            bp_systolic: 142,
            bp_diastolic: 88,
            heartRate: 82,
            respiratoryRate: 18,
            temperature: 36.8,
            spo2: 98,
            weight: 67,
            height: 162,
            bmi: 25.5,
          }}
        />
      </section>

      {/* Blood Pressure Trend */}
      <section>
        <div className="rounded-xl border border-[#1E2D45] bg-[#111827] p-5">
          <h3 className="text-base font-semibold text-[#F1F5F9] mb-4">Blood Pressure Trend</h3>
          <ResponsiveContainer width="100%" height={240}>
            <LineChart data={VITALS_HISTORY} margin={{ top: 5, right: 10, left: -20, bottom: 5 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#1E2D45" />
              <XAxis dataKey="date" tick={{ fontSize: 11, fill: '#475569' }} />
              <YAxis tick={{ fontSize: 11, fill: '#475569' }} domain={[60, 180]} />
              <Tooltip content={<ChartTooltipContent />} />
              <Legend
                wrapperStyle={{ fontSize: 12 }}
                formatter={(v) => <span style={{ color: '#94A3B8' }}>{v}</span>}
              />
              <Line
                type="monotone"
                dataKey="systolic"
                stroke="#EF4444"
                strokeWidth={2}
                dot={{ fill: '#EF4444', r: 3 }}
                name="Systolic"
              />
              <Line
                type="monotone"
                dataKey="diastolic"
                stroke="#F59E0B"
                strokeWidth={2}
                dot={{ fill: '#F59E0B', r: 3 }}
                name="Diastolic"
              />
            </LineChart>
          </ResponsiveContainer>
          <p className="mt-2 text-xs text-[#475569]">Reference: Systolic 90–140 mmHg · Diastolic 60–90 mmHg</p>
        </div>
      </section>

      {/* Heart Rate & SpO2 */}
      <div className="grid md:grid-cols-2 gap-6">
        <div className="rounded-xl border border-[#1E2D45] bg-[#111827] p-5">
          <h3 className="text-base font-semibold text-[#F1F5F9] mb-4">Heart Rate</h3>
          <ResponsiveContainer width="100%" height={200}>
            <LineChart data={VITALS_HISTORY} margin={{ top: 5, right: 10, left: -20, bottom: 5 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#1E2D45" />
              <XAxis dataKey="date" tick={{ fontSize: 10, fill: '#475569' }} />
              <YAxis tick={{ fontSize: 10, fill: '#475569' }} domain={[50, 120]} />
              <Tooltip content={<ChartTooltipContent />} />
              <Line
                type="monotone"
                dataKey="heartRate"
                stroke="#3B82F6"
                strokeWidth={2}
                dot={{ fill: '#3B82F6', r: 3 }}
                name="HR (bpm)"
              />
            </LineChart>
          </ResponsiveContainer>
        </div>

        <div className="rounded-xl border border-[#1E2D45] bg-[#111827] p-5">
          <h3 className="text-base font-semibold text-[#F1F5F9] mb-4">SpO₂</h3>
          <ResponsiveContainer width="100%" height={200}>
            <LineChart data={VITALS_HISTORY} margin={{ top: 5, right: 10, left: -20, bottom: 5 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#1E2D45" />
              <XAxis dataKey="date" tick={{ fontSize: 10, fill: '#475569' }} />
              <YAxis tick={{ fontSize: 10, fill: '#475569' }} domain={[90, 100]} />
              <Tooltip content={<ChartTooltipContent />} />
              <Line
                type="monotone"
                dataKey="spo2"
                stroke="#10B981"
                strokeWidth={2}
                dot={{ fill: '#10B981', r: 3 }}
                name="SpO₂ (%)"
              />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Temperature */}
      <div className="rounded-xl border border-[#1E2D45] bg-[#111827] p-5">
        <h3 className="text-base font-semibold text-[#F1F5F9] mb-4">Temperature</h3>
        <ResponsiveContainer width="100%" height={200}>
          <LineChart data={VITALS_HISTORY} margin={{ top: 5, right: 10, left: -20, bottom: 5 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="#1E2D45" />
            <XAxis dataKey="date" tick={{ fontSize: 10, fill: '#475569' }} />
            <YAxis tick={{ fontSize: 10, fill: '#475569' }} domain={[35.5, 40.5]} />
            <Tooltip content={<ChartTooltipContent />} />
            <Line
              type="monotone"
              dataKey="temperature"
              stroke="#F97316"
              strokeWidth={2}
              dot={{ fill: '#F97316', r: 3 }}
              name="Temp (°C)"
            />
          </LineChart>
        </ResponsiveContainer>
        <p className="mt-2 text-xs text-[#475569]">Reference: 36.1–37.5 °C (Normal), &gt;38.0°C (Fever)</p>
      </div>

      {/* Vitals table */}
      <div className="rounded-xl border border-[#1E2D45] bg-[#111827] overflow-hidden">
        <div className="p-4 border-b border-[#1E2D45]">
          <h3 className="text-base font-semibold text-[#F1F5F9]">Vitals History Table</h3>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-sm" aria-label="Vitals history">
            <thead>
              <tr className="border-b border-[#1E2D45] bg-[#1A2235]">
                {['Date', 'BP (Sys/Dia)', 'Heart Rate', 'SpO₂', 'Temperature', 'Recorded By'].map((h) => (
                  <th key={h} className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wider text-[#475569]">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-[#162032]">
              {VITALS_HISTORY.slice().reverse().map((v, i) => (
                <tr key={i} className="hover:bg-[#1A2235]/50">
                  <td className="px-4 py-3"><MonoValue size="xs">{v.date}</MonoValue></td>
                  <td className="px-4 py-3">
                    <MonoValue size="sm" className={v.systolic > 140 || v.diastolic > 90 ? 'text-[#EF4444]' : 'text-[#F1F5F9]'}>
                      {v.systolic}/{v.diastolic}
                    </MonoValue>
                    <span className="ml-1 text-xs text-[#475569]">mmHg</span>
                  </td>
                  <td className="px-4 py-3">
                    <MonoValue size="sm">{v.heartRate}</MonoValue>
                    <span className="ml-1 text-xs text-[#475569]">bpm</span>
                  </td>
                  <td className="px-4 py-3">
                    <MonoValue size="sm" className={v.spo2 < 95 ? 'text-[#EF4444]' : 'text-[#F1F5F9]'}>{v.spo2}%</MonoValue>
                  </td>
                  <td className="px-4 py-3">
                    <MonoValue size="sm" className={v.temperature > 37.5 ? 'text-[#F59E0B]' : 'text-[#F1F5F9]'}>
                      {v.temperature}°C
                    </MonoValue>
                  </td>
                  <td className="px-4 py-3 text-[#475569]">Dr. Priya Shah</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  )
}
