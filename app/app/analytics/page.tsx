'use client'

import { PageHeader } from '@/components/layout/page-header'
import { MonoValue } from '@/components/ui/mono-value'
import {
  LineChart, Line, BarChart, Bar, ScatterChart, Scatter,
  XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend
} from 'recharts'

// ── Data ───────────────────────────────────────────────────────────────────

const accuracyData = [
  { date: 'Jun 01', accuracy: 82.1, cases: 47 },
  { date: 'Jun 02', accuracy: 79.4, cases: 38 },
  { date: 'Jun 03', accuracy: 84.2, cases: 52 },
  { date: 'Jun 04', accuracy: 81.7, cases: 43 },
  { date: 'Jun 05', accuracy: 86.3, cases: 61 },
  { date: 'Jun 06', accuracy: 83.9, cases: 55 },
  { date: 'Jun 07', accuracy: 80.1, cases: 39 },
  { date: 'Jun 08', accuracy: 87.5, cases: 68 },
  { date: 'Jun 09', accuracy: 85.2, cases: 59 },
  { date: 'Jun 10', accuracy: 88.4, cases: 72 },
  { date: 'Jun 11', accuracy: 82.7, cases: 48 },
  { date: 'Jun 12', accuracy: 79.8, cases: 36 },
  { date: 'Jun 13', accuracy: 85.1, cases: 57 },
  { date: 'Jun 14', accuracy: 86.9, cases: 64 },
  { date: 'Jun 15', accuracy: 84.3, cases: 51 },
  { date: 'Jun 16', accuracy: 87.2, cases: 69 },
  { date: 'Jun 17', accuracy: 89.1, cases: 74 },
  { date: 'Jun 18', accuracy: 85.8, cases: 62 },
  { date: 'Jun 19', accuracy: 83.4, cases: 49 },
  { date: 'Jun 20', accuracy: 88.7, cases: 71 },
  { date: 'Jun 21', accuracy: 86.5, cases: 66 },
  { date: 'Jun 22', accuracy: 90.2, cases: 79 },
  { date: 'Jun 23', accuracy: 87.9, cases: 70 },
  { date: 'Jun 24', accuracy: 85.4, cases: 58 },
  { date: 'Jun 25', accuracy: 89.6, cases: 76 },
  { date: 'Jun 26', accuracy: 88.1, cases: 73 },
  { date: 'Jun 27', accuracy: 91.3, cases: 82 },
  { date: 'Jun 28', accuracy: 87.4, cases: 67 },
  { date: 'Jun 29', accuracy: 90.8, cases: 80 },
  { date: 'Jun 30', accuracy: 92.1, cases: 89 },
]

const departmentDisagreement = [
  { dept: 'Medicine', rate: 22.4 },
  { dept: 'Surgery', rate: 15.7 },
  { dept: 'Pediatrics', rate: 18.3 },
  { dept: 'Obstetrics', rate: 12.9 },
  { dept: 'Cardiology', rate: 19.8 },
  { dept: 'Neurology', rate: 27.1 },
  { dept: 'Orthopaedics', rate: 14.2 },
  { dept: 'Emergency', rate: 24.6 },
]

const calibrationData = [
  { predicted: 10, actual: 12 },
  { predicted: 15, actual: 18 },
  { predicted: 20, actual: 17 },
  { predicted: 25, actual: 28 },
  { predicted: 30, actual: 26 },
  { predicted: 40, actual: 38 },
  { predicted: 45, actual: 47 },
  { predicted: 50, actual: 52 },
  { predicted: 55, actual: 53 },
  { predicted: 60, actual: 58 },
  { predicted: 70, actual: 69 },
  { predicted: 75, actual: 78 },
  { predicted: 80, actual: 77 },
  { predicted: 88, actual: 85 },
  { predicted: 95, actual: 93 },
]

const idealLine = [
  { predicted: 0, actual: 0 },
  { predicted: 100, actual: 100 },
]

// 7 rows (Mon-Sun) × 12 cols (6am-5pm)
const heatmapData: number[][] = [
  [2,  4,  8, 14, 18, 22, 20, 17, 15, 12,  8,  4],
  [3,  5,  9, 16, 21, 25, 23, 19, 16, 13,  9,  5],
  [2,  4,  7, 12, 17, 20, 19, 16, 14, 11,  7,  3],
  [3,  6, 10, 15, 19, 23, 22, 18, 15, 12,  8,  4],
  [4,  7, 11, 17, 22, 26, 24, 21, 17, 13, 10,  5],
  [1,  3,  5,  9, 12, 14, 13, 11,  9,  7,  5,  2],
  [1,  2,  4,  7,  9, 11, 10,  8,  7,  5,  3,  1],
]
const weekDays = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun']
const hours = ['6am', '7am', '8am', '9am', '10am', '11am', '12pm', '1pm', '2pm', '3pm', '4pm', '5pm']

function heatmapColor(count: number): string {
  if (count <= 4) return 'rgba(59,130,246,0.12)'
  if (count <= 10) return 'rgba(59,130,246,0.30)'
  if (count <= 18) return 'rgba(59,130,246,0.55)'
  return 'rgba(59,130,246,0.85)'
}

const topConditions = [
  { condition: 'Dengue Fever', count: 318 },
  { condition: 'Hypertension', count: 287 },
  { condition: 'T2 Diabetes', count: 241 },
  { condition: 'Malaria', count: 198 },
  { condition: 'Tuberculosis', count: 162 },
  { condition: 'URTI', count: 143 },
  { condition: 'ACS', count: 112 },
  { condition: 'Typhoid', count: 94 },
  { condition: 'COPD', count: 78 },
  { condition: 'CKD', count: 51 },
]

const overrideData = [
  { doctor: 'Dr. Priya Menon',      acceptsAI: 91, overrides: 9,  overrideCorrect: 44 },
  { doctor: 'Dr. Arjun Sharma',     acceptsAI: 76, overrides: 24, overrideCorrect: 71 },
  { doctor: 'Dr. Kavita Nair',      acceptsAI: 88, overrides: 12, overrideCorrect: 58 },
  { doctor: 'Dr. Rohit Verma',      acceptsAI: 62, overrides: 38, overrideCorrect: 82 },
  { doctor: 'Dr. Sunita Iyer',      acceptsAI: 95, overrides: 5,  overrideCorrect: 20 },
  { doctor: 'Dr. Manish Gupta',     acceptsAI: 79, overrides: 21, overrideCorrect: 67 },
  { doctor: 'Dr. Deepa Krishnan',   acceptsAI: 84, overrides: 16, overrideCorrect: 63 },
  { doctor: 'Dr. Vikram Patel',     acceptsAI: 57, overrides: 43, overrideCorrect: 79 },
]

// ── Custom Tooltip ─────────────────────────────────────────────────────────

function AccuracyTooltip({ active, payload, label }: { active?: boolean; payload?: Array<{ value: number }>; label?: string }) {
  if (!active || !payload?.length) return null
  return (
    <div style={{ background: 'var(--color-bg-elevated)', border: '1px solid var(--color-border)', borderRadius: 6, padding: '8px 12px' }}>
      <p style={{ color: 'var(--color-text-secondary)', fontSize: 12, marginBottom: 4 }}>{label}</p>
      <p style={{ color: '#3B82F6', fontSize: 14, fontFamily: 'monospace' }}>{payload[0]?.value.toFixed(1)}% accuracy</p>
      {payload[1] && <p style={{ color: 'var(--color-text-muted)', fontSize: 12 }}>{payload[1].value} cases</p>}
    </div>
  )
}

function BarTooltip({ active, payload, label }: { active?: boolean; payload?: Array<{ value: number }>; label?: string }) {
  if (!active || !payload?.length) return null
  return (
    <div style={{ background: 'var(--color-bg-elevated)', border: '1px solid var(--color-border)', borderRadius: 6, padding: '8px 12px' }}>
      <p style={{ color: 'var(--color-text-secondary)', fontSize: 12, marginBottom: 4 }}>{label}</p>
      <p style={{ color: '#F59E0B', fontSize: 14, fontFamily: 'monospace' }}>{payload[0]?.value}% disagreement</p>
    </div>
  )
}

function ScatterTooltip({ active, payload }: { active?: boolean; payload?: Array<{ name: string; value: number }> }) {
  if (!active || !payload?.length) return null
  const predicted = payload.find(p => p.name === 'predicted')?.value
  const actual = payload.find(p => p.name === 'actual')?.value
  return (
    <div style={{ background: 'var(--color-bg-elevated)', border: '1px solid var(--color-border)', borderRadius: 6, padding: '8px 12px' }}>
      <p style={{ color: 'var(--color-text-secondary)', fontSize: 12 }}>Predicted: <span style={{ color: '#06B6D4', fontFamily: 'monospace' }}>{predicted}%</span></p>
      <p style={{ color: 'var(--color-text-secondary)', fontSize: 12 }}>Actual: <span style={{ color: '#06B6D4', fontFamily: 'monospace' }}>{actual}%</span></p>
    </div>
  )
}

function ConditionTooltip({ active, payload, label }: { active?: boolean; payload?: Array<{ value: number }>; label?: string }) {
  if (!active || !payload?.length) return null
  return (
    <div style={{ background: 'var(--color-bg-elevated)', border: '1px solid var(--color-border)', borderRadius: 6, padding: '8px 12px' }}>
      <p style={{ color: 'var(--color-text-secondary)', fontSize: 12, marginBottom: 4 }}>{label}</p>
      <p style={{ color: '#10B981', fontSize: 14, fontFamily: 'monospace' }}>{payload[0]?.value} cases</p>
    </div>
  )
}

// ── Stat Card ──────────────────────────────────────────────────────────────

function StatCard({ label, value, sub, subColor = 'var(--color-text-secondary)' }: {
  label: string
  value: string
  sub: string
  subColor?: string
}) {
  return (
    <div style={{
      background: 'var(--color-bg-surface)',
      border: '1px solid var(--color-border)',
      borderRadius: 8,
      padding: '20px 24px',
    }}>
      <p style={{ color: 'var(--color-text-muted)', fontSize: 12, textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: 8 }}>{label}</p>
      <MonoValue size="2xl" style={{ color: 'var(--color-text-primary)' }}>{value}</MonoValue>
      <p style={{ color: subColor, fontSize: 12, marginTop: 6 }}>{sub}</p>
    </div>
  )
}

// ── Chart Card ─────────────────────────────────────────────────────────────

function ChartCard({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div style={{
      background: 'var(--color-bg-surface)',
      border: '1px solid var(--color-border)',
      borderRadius: 8,
      padding: '20px 24px',
    }}>
      <p style={{ color: 'var(--color-text-primary)', fontSize: 15, fontWeight: 600, marginBottom: 16 }}>{title}</p>
      {children}
    </div>
  )
}

// ── Page ───────────────────────────────────────────────────────────────────

export default function AnalyticsPage() {
  return (
    <div style={{ padding: '24px 32px', background: 'var(--color-bg-base)', minHeight: '100vh' }}>
      <PageHeader
        title="Analytics"
        subtitle="AI diagnostic performance metrics — last 30 days"
      />

      {/* ── Stat Row ── */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 16, marginBottom: 24 }}>
        <StatCard
          label="Overall Diagnostic Accuracy"
          value="87.4%"
          sub="↑ 2.1% this month"
          subColor="var(--color-success)"
        />
        <StatCard
          label="Total Cases Analyzed"
          value="12,847"
          sub="Since platform launch"
        />
        <StatCard
          label="Agent Disagreement Rate"
          value="18.3%"
          sub="Multi-agent consensus failures"
          subColor="var(--color-warning)"
        />
        <StatCard
          label="Avg Pipeline Time"
          value="28.4s"
          sub="End-to-end inference"
        />
      </div>

      {/* ── Row 1: Accuracy over time ── */}
      <div style={{ marginBottom: 24 }}>
        <ChartCard title="Diagnostic Accuracy Over Time (Last 30 Days)">
          <ResponsiveContainer width="100%" height={280}>
            <LineChart data={accuracyData} margin={{ top: 4, right: 16, left: 0, bottom: 4 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#1E2D45" />
              <XAxis dataKey="date" tick={{ fill: '#475569', fontSize: 11 }} tickLine={false} axisLine={{ stroke: '#1E2D45' }} interval={4} />
              <YAxis domain={[75, 95]} tick={{ fill: '#475569', fontSize: 11 }} tickLine={false} axisLine={{ stroke: '#1E2D45' }} unit="%" />
              <Tooltip content={<AccuracyTooltip />} />
              <Line type="monotone" dataKey="accuracy" stroke="#3B82F6" strokeWidth={2} dot={false} activeDot={{ r: 4, fill: '#3B82F6' }} />
            </LineChart>
          </ResponsiveContainer>
        </ChartCard>
      </div>

      {/* ── Row 2: Department disagreement + Calibration ── */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16, marginBottom: 24 }}>
        <ChartCard title="Agent Disagreement Rate by Department">
          <ResponsiveContainer width="100%" height={260}>
            <BarChart data={departmentDisagreement} margin={{ top: 4, right: 16, left: 0, bottom: 4 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#1E2D45" vertical={false} />
              <XAxis dataKey="dept" tick={{ fill: '#475569', fontSize: 10 }} tickLine={false} axisLine={{ stroke: '#1E2D45' }} />
              <YAxis tick={{ fill: '#475569', fontSize: 11 }} tickLine={false} axisLine={{ stroke: '#1E2D45' }} unit="%" />
              <Tooltip content={<BarTooltip />} />
              <Bar dataKey="rate" fill="#F59E0B" radius={[3, 3, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </ChartCard>

        <ChartCard title="Confidence Calibration Curve">
          <ResponsiveContainer width="100%" height={260}>
            <ScatterChart margin={{ top: 4, right: 16, left: 0, bottom: 4 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#1E2D45" />
              <XAxis type="number" dataKey="predicted" name="predicted" domain={[0, 100]} tick={{ fill: '#475569', fontSize: 11 }} tickLine={false} axisLine={{ stroke: '#1E2D45' }} unit="%" label={{ value: 'Predicted Confidence', position: 'insideBottom', offset: -2, fill: '#475569', fontSize: 11 }} />
              <YAxis type="number" dataKey="actual" name="actual" domain={[0, 100]} tick={{ fill: '#475569', fontSize: 11 }} tickLine={false} axisLine={{ stroke: '#1E2D45' }} unit="%" />
              <Tooltip content={<ScatterTooltip />} />
              <Scatter name="Calibration" data={calibrationData} fill="#06B6D4" opacity={0.85} />
              <Scatter name="Ideal" data={idealLine} fill="none" line={{ stroke: '#3B82F6', strokeWidth: 1.5, strokeDasharray: '4 4' }} shape={() => null as unknown as React.ReactElement} />
            </ScatterChart>
          </ResponsiveContainer>
          <div style={{ display: 'flex', gap: 16, marginTop: 8 }}>
            <span style={{ fontSize: 11, color: '#475569', display: 'flex', alignItems: 'center', gap: 4 }}>
              <span style={{ width: 10, height: 10, borderRadius: '50%', background: '#06B6D4', display: 'inline-block' }} /> Model
            </span>
            <span style={{ fontSize: 11, color: '#475569', display: 'flex', alignItems: 'center', gap: 4 }}>
              <span style={{ width: 16, height: 2, background: '#3B82F6', display: 'inline-block' }} /> Ideal
            </span>
          </div>
        </ChartCard>
      </div>

      {/* ── Row 3: Heatmap + Top Conditions ── */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16, marginBottom: 24 }}>
        <ChartCard title="Case Volume Heatmap (6am–5pm)">
          <div style={{ overflowX: 'auto' }}>
            <div style={{ display: 'flex', gap: 0, alignItems: 'flex-start' }}>
              {/* Day labels */}
              <div style={{ display: 'flex', flexDirection: 'column', gap: 4, marginRight: 8, paddingTop: 20 }}>
                {weekDays.map(d => (
                  <div key={d} style={{ height: 24, display: 'flex', alignItems: 'center', color: '#475569', fontSize: 11, minWidth: 28 }}>{d}</div>
                ))}
              </div>
              {/* Grid */}
              <div style={{ flex: 1 }}>
                {/* Hour headers */}
                <div style={{ display: 'grid', gridTemplateColumns: `repeat(${hours.length}, 1fr)`, gap: 3, marginBottom: 3 }}>
                  {hours.map(h => (
                    <div key={h} style={{ textAlign: 'center', color: '#475569', fontSize: 9 }}>{h}</div>
                  ))}
                </div>
                {/* Cells */}
                {heatmapData.map((row, ri) => (
                  <div key={ri} style={{ display: 'grid', gridTemplateColumns: `repeat(${hours.length}, 1fr)`, gap: 3, marginBottom: 3 }}>
                    {row.map((count, ci) => (
                      <div
                        key={ci}
                        title={`${weekDays[ri]} ${hours[ci]}: ${count} cases`}
                        style={{
                          height: 24,
                          borderRadius: 3,
                          background: heatmapColor(count),
                          border: '1px solid rgba(30,45,69,0.6)',
                        }}
                      />
                    ))}
                  </div>
                ))}
              </div>
            </div>
            {/* Legend */}
            <div style={{ display: 'flex', alignItems: 'center', gap: 6, marginTop: 10 }}>
              <span style={{ fontSize: 10, color: '#475569' }}>Low</span>
              {['rgba(59,130,246,0.12)', 'rgba(59,130,246,0.30)', 'rgba(59,130,246,0.55)', 'rgba(59,130,246,0.85)'].map((bg, i) => (
                <div key={i} style={{ width: 20, height: 14, background: bg, borderRadius: 2, border: '1px solid rgba(30,45,69,0.6)' }} />
              ))}
              <span style={{ fontSize: 10, color: '#475569' }}>High</span>
            </div>
          </div>
        </ChartCard>

        <ChartCard title="Top 10 Conditions This Month">
          <ResponsiveContainer width="100%" height={280}>
            <BarChart data={topConditions} layout="vertical" margin={{ top: 4, right: 16, left: 80, bottom: 4 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#1E2D45" horizontal={false} />
              <XAxis type="number" tick={{ fill: '#475569', fontSize: 11 }} tickLine={false} axisLine={{ stroke: '#1E2D45' }} />
              <YAxis type="category" dataKey="condition" tick={{ fill: '#94A3B8', fontSize: 11 }} tickLine={false} axisLine={false} width={80} />
              <Tooltip content={<ConditionTooltip />} />
              <Bar dataKey="count" fill="#10B981" radius={[0, 3, 3, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </ChartCard>
      </div>

      {/* ── Doctor Override Analysis ── */}
      <ChartCard title="Doctor Override Analysis">
        <div style={{ overflowX: 'auto' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse' }}>
            <thead>
              <tr style={{ borderBottom: '1px solid var(--color-border)' }}>
                {['Doctor', 'Accepts AI (%)', 'Overrides (%)', 'Override → Correct (%)'].map(h => (
                  <th key={h} style={{ padding: '10px 16px', textAlign: 'left', color: 'var(--color-text-muted)', fontSize: 11, textTransform: 'uppercase', letterSpacing: '0.05em', fontWeight: 500, whiteSpace: 'nowrap' }}>{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {overrideData.map((row, i) => (
                <tr key={i} style={{ borderBottom: '1px solid var(--color-border-muted)' }}>
                  <td style={{ padding: '12px 16px', color: 'var(--color-text-primary)', fontSize: 14 }}>{row.doctor}</td>
                  <td style={{ padding: '12px 16px' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                      <div style={{ flex: 1, height: 6, background: 'var(--color-bg-elevated)', borderRadius: 3, maxWidth: 100 }}>
                        <div style={{ width: `${row.acceptsAI}%`, height: '100%', background: '#10B981', borderRadius: 3 }} />
                      </div>
                      <MonoValue size="sm" style={{ color: 'var(--color-text-primary)' }}>{row.acceptsAI}%</MonoValue>
                    </div>
                  </td>
                  <td style={{ padding: '12px 16px' }}>
                    <MonoValue size="sm" style={{ color: row.overrides > 30 ? '#F59E0B' : 'var(--color-text-secondary)' }}>{row.overrides}%</MonoValue>
                  </td>
                  <td style={{ padding: '12px 16px' }}>
                    <MonoValue size="sm" style={{ color: row.overrideCorrect >= 70 ? '#10B981' : row.overrideCorrect >= 50 ? '#F59E0B' : '#EF4444' }}>{row.overrideCorrect}%</MonoValue>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </ChartCard>
    </div>
  )
}
