'use client'

import { useState } from 'react'
import {
  Activity,
  Calendar,
  CheckCircle2,
  MapPin,
  RefreshCw,
  User,
} from 'lucide-react'
import { toast } from 'sonner'
import { PageHeader } from '@/components/layout/PageHeader'
import { MonoValue } from '@/components/ui/MonoValue'
import { StatusBadge } from '@/components/ui/StatusBadge'
import { formatDate } from '@/lib/utils'

interface AssignedPatient {
  id: string
  name: string
  age: number
  gender: 'M' | 'F'
  village: string
  status: 'critical' | 'followup' | 'stable'
  lastVisited: string
}

interface HomeVisit {
  id: string
  patientName: string
  address: string
  reason: string
  priority: 'Critical' | 'High' | 'Medium'
  due: string
}

interface Referral {
  id: string
  patient: string
  referredTo: string
  facility: string
  date: string
  status: 'Accepted' | 'Completed' | 'Pending'
}

const PATIENTS: AssignedPatient[] = [
  { id: 'p1', name: 'Rajesh Kumar', age: 58, gender: 'M', village: 'Village Pali', status: 'critical', lastVisited: '3 days ago' },
  { id: 'p2', name: 'Sunita Devi', age: 34, gender: 'F', village: 'Village Khed', status: 'followup', lastVisited: '1 day ago' },
  { id: 'p3', name: 'Mohammed Baig', age: 45, gender: 'M', village: 'Village Rania', status: 'critical', lastVisited: '5 days ago' },
  { id: 'p4', name: 'Priya Devi', age: 28, gender: 'F', village: 'Village Barmer', status: 'followup', lastVisited: '2 days ago' },
  { id: 'p5', name: 'Lakshmi Rao', age: 62, gender: 'F', village: 'Village Sojat', status: 'followup', lastVisited: '4 days ago' },
  { id: 'p6', name: 'Arjun Khanna', age: 39, gender: 'M', village: 'Village Nagaur', status: 'stable', lastVisited: '7 days ago' },
]

const HOME_VISITS: HomeVisit[] = [
  { id: 'v1', patientName: 'Rajesh Kumar', address: 'Pali Village', reason: 'Malaria follow-up', priority: 'High', due: '2026-07-04' },
  { id: 'v2', patientName: 'Mohammed Baig', address: 'Rania Village', reason: 'TB medication check', priority: 'Critical', due: '2026-07-04' },
  { id: 'v3', patientName: 'Priya Devi', address: 'Barmer Village', reason: 'Antenatal checkup', priority: 'High', due: '2026-07-05' },
  { id: 'v4', patientName: 'Lakshmi Rao', address: 'Sojat Village', reason: 'Hypertension monitoring', priority: 'Medium', due: '2026-07-06' },
]

const REFERRALS: Referral[] = [
  { id: 'r1', patient: 'Rajesh Kumar', referredTo: 'Dr. Priya Sharma', facility: 'District Hospital Pali', date: '2026-07-01', status: 'Accepted' },
  { id: 'r2', patient: 'Sunita Devi', referredTo: 'Dr. Arjun Mehta', facility: 'PHC Khed', date: '2026-06-30', status: 'Completed' },
  { id: 'r3', patient: 'Mohammed Baig', referredTo: 'Dr. Rohan Gupta', facility: 'TB Centre Nagaur', date: '2026-07-02', status: 'Pending' },
  { id: 'r4', patient: 'Priya Devi', referredTo: 'Gynaecologist', facility: 'Medical College Jodhpur', date: '2026-06-28', status: 'Completed' },
]

const statusVariant = {
  critical: 'danger',
  followup: 'warning',
  stable: 'success',
} as const

const statusLabel = {
  critical: 'Critical',
  followup: 'Follow-up',
  stable: 'Stable',
} as const

const priorityVariant = {
  Critical: 'danger',
  High: 'warning',
  Medium: 'info',
} as const

const referralVariant = {
  Completed: 'success',
  Accepted: 'info',
  Pending: 'warning',
} as const

const cardClass = 'rounded-xl border border-border bg-bg-surface p-4'
const inputClass =
  'w-full rounded-lg border border-border bg-bg-elevated px-3 py-2.5 text-lg text-text-primary placeholder:text-text-muted focus:border-border-focus focus:outline-none'

function FieldMap() {
  const zones = [
    { id: 'A', x: 20, y: 20, w: 160, h: 120, label: 'Zone A' },
    { id: 'B', x: 220, y: 20, w: 160, h: 120, label: 'Zone B' },
    { id: 'C', x: 20, y: 160, w: 160, h: 120, label: 'Zone C' },
    { id: 'D', x: 220, y: 160, w: 160, h: 120, label: 'Zone D' },
  ]

  const dots: { cx: number; cy: number; status: AssignedPatient['status']; initials: string }[] = [
    { cx: 60, cy: 55, status: 'critical', initials: 'RK' },
    { cx: 140, cy: 95, status: 'followup', initials: 'SD' },
    { cx: 270, cy: 45, status: 'critical', initials: 'MB' },
    { cx: 350, cy: 90, status: 'followup', initials: 'PD' },
    { cx: 55, cy: 210, status: 'followup', initials: 'LR' },
    { cx: 130, cy: 250, status: 'stable', initials: 'AK' },
  ]

  const dotClass = {
    critical: 'fill-danger',
    followup: 'fill-warning',
    stable: 'fill-success',
  }

  return (
    <div className="space-y-3">
      <svg viewBox="0 0 400 300" className="w-full overflow-hidden rounded-lg" aria-label="Field coverage map">
        <rect width="400" height="300" className="fill-bg-base" />
        {zones.map((z) => (
          <g key={z.id}>
            <rect
              x={z.x}
              y={z.y}
              width={z.w}
              height={z.h}
              className="fill-primary/10 stroke-primary/30"
              strokeWidth={1}
              rx={4}
            />
            <text
              x={z.x + 8}
              y={z.y + 18}
              className="fill-primary/60 text-[11px] font-semibold"
              style={{ fontFamily: 'var(--font-sans)' }}
            >
              {z.label}
            </text>
          </g>
        ))}
        {dots.map((d) => (
          <g key={d.initials}>
            <circle cx={d.cx} cy={d.cy} r={14} className={`${dotClass[d.status]} opacity-20`} />
            <circle cx={d.cx} cy={d.cy} r={10} className={dotClass[d.status]} />
            <text
              x={d.cx}
              y={d.cy + 4}
              textAnchor="middle"
              className="fill-bg-base text-[7px] font-bold"
              style={{ fontFamily: 'var(--font-sans)' }}
            >
              {d.initials}
            </text>
          </g>
        ))}
      </svg>
      <div className="flex flex-wrap items-center gap-5">
        <div className="flex items-center gap-1.5">
          <span className="h-2.5 w-2.5 rounded-full bg-danger" />
          <span className="text-xs text-text-secondary">Critical</span>
        </div>
        <div className="flex items-center gap-1.5">
          <span className="h-2.5 w-2.5 rounded-full bg-warning" />
          <span className="text-xs text-text-secondary">Needs follow-up</span>
        </div>
        <div className="flex items-center gap-1.5">
          <span className="h-2.5 w-2.5 rounded-full bg-success" />
          <span className="text-xs text-text-secondary">Stable</span>
        </div>
      </div>
    </div>
  )
}

export default function CommunityHealthPage() {
  const [vitals, setVitals] = useState({
    patientSearch: '',
    bpSystolic: '',
    bpDiastolic: '',
    heartRate: '',
    temperature: '',
    spo2: '',
    weight: '',
  })

  function handleVitalsSubmit(e: React.FormEvent) {
    e.preventDefault()
    toast.success('Vitals submitted for field sync')
    setVitals({
      patientSearch: '',
      bpSystolic: '',
      bpDiastolic: '',
      heartRate: '',
      temperature: '',
      spo2: '',
      weight: '',
    })
  }

  return (
    <div className="space-y-6">
      <PageHeader
        title="Community Health"
        subtitle="ASHA worker dashboard — field operations"
        actions={
          <button
            type="button"
            onClick={() => toast.success('Field data synced')}
            className="inline-flex items-center gap-2 rounded-md border border-primary px-3 py-1.5 text-sm font-medium text-primary hover:bg-primary-muted transition-colors"
          >
            <RefreshCw className="h-4 w-4" />
            Sync Field Data
          </button>
        }
      />

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-[1fr_480px]">
        <section className={cardClass}>
          <div className="mb-4 flex items-center gap-2">
            <MapPin className="h-4 w-4 text-text-secondary" />
            <h2 className="text-sm font-semibold text-text-primary">
              Field Coverage Area — Sector 7, Rajasthan
            </h2>
          </div>
          <FieldMap />
        </section>

        <div className="space-y-4">
          <section className={cardClass}>
            <div className="mb-3 flex items-center gap-2">
              <User className="h-4 w-4 text-text-secondary" />
              <h2 className="text-sm font-semibold text-text-primary">Assigned Patients</h2>
              <span className="ml-auto text-xs text-text-muted">{PATIENTS.length} total</span>
            </div>
            <div className="max-h-64 space-y-2 overflow-y-auto pr-1">
              {PATIENTS.map((p) => (
                <div
                  key={p.id}
                  className="flex items-center gap-3 rounded-lg border border-border bg-bg-elevated px-3 py-2"
                >
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-baseline gap-1.5">
                      <span className="truncate text-sm font-medium text-text-primary">{p.name}</span>
                      <span className="shrink-0 text-xs text-text-muted">
                        {p.age}
                        {p.gender}
                      </span>
                    </div>
                    <div className="mt-0.5 flex items-center gap-1">
                      <MapPin className="h-3 w-3 shrink-0 text-text-muted" />
                      <span className="truncate text-xs text-text-muted">{p.village}</span>
                    </div>
                  </div>
                  <div className="flex shrink-0 flex-col items-end gap-1">
                    <StatusBadge label={statusLabel[p.status]} variant={statusVariant[p.status]} dot />
                    <span className="text-xs text-text-muted">{p.lastVisited}</span>
                  </div>
                </div>
              ))}
            </div>
          </section>

          <section className={cardClass}>
            <div className="mb-3 flex items-center gap-2">
              <Calendar className="h-4 w-4 text-text-secondary" />
              <h2 className="text-sm font-semibold text-text-primary">Pending Home Visits</h2>
              <span className="ml-auto text-xs text-text-muted">{HOME_VISITS.length} pending</span>
            </div>
            <div className="space-y-2">
              {HOME_VISITS.map((v) => (
                <div
                  key={v.id}
                  className="space-y-1.5 rounded-lg border border-border bg-bg-elevated px-3 py-2.5"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <p className="text-sm font-medium text-text-primary">{v.patientName}</p>
                      <div className="mt-0.5 flex items-center gap-1">
                        <MapPin className="h-3 w-3 text-text-muted" />
                        <span className="text-xs text-text-muted">{v.address}</span>
                      </div>
                    </div>
                    <StatusBadge label={v.priority} variant={priorityVariant[v.priority]} dot />
                  </div>
                  <p className="text-xs text-text-secondary">{v.reason}</p>
                  <div className="flex items-center justify-between">
                    <MonoValue size="xs" className="text-text-muted">
                      Due: {formatDate(v.due)}
                    </MonoValue>
                    <button
                      type="button"
                      onClick={() => toast.success(`Visit marked complete for ${v.patientName}`)}
                      className="inline-flex items-center gap-1 rounded border border-border px-2 py-0.5 text-xs text-text-secondary hover:border-success hover:text-success transition-colors"
                    >
                      <CheckCircle2 className="h-3 w-3" />
                      Mark Complete
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </section>

          <section className={cardClass}>
            <div className="mb-4 flex items-center gap-2">
              <Activity className="h-4 w-4 text-text-secondary" />
              <h2 className="text-lg font-semibold text-text-primary">Quick Vitals Submission</h2>
            </div>
            <form onSubmit={handleVitalsSubmit} className="space-y-3">
              <div>
                <label className="mb-1 block text-sm font-medium text-text-secondary">
                  Patient Name / ABHA ID
                </label>
                <input
                  type="text"
                  value={vitals.patientSearch}
                  onChange={(e) => setVitals((v) => ({ ...v, patientSearch: e.target.value }))}
                  placeholder="Search patient or enter ABHA ID…"
                  className={inputClass}
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                {(
                  [
                    ['bpSystolic', 'BP Systolic (mmHg)', '120'],
                    ['bpDiastolic', 'BP Diastolic (mmHg)', '80'],
                    ['heartRate', 'Heart Rate (bpm)', '72'],
                    ['temperature', 'Temperature (°C)', '36.6'],
                    ['spo2', 'SpO₂ (%)', '98'],
                    ['weight', 'Weight (kg)', '65'],
                  ] as const
                ).map(([key, label, placeholder]) => (
                  <div key={key}>
                    <label className="mb-1 block text-sm font-medium text-text-secondary">
                      {label}
                    </label>
                    <input
                      type="number"
                      step={key === 'temperature' || key === 'weight' ? '0.1' : '1'}
                      placeholder={placeholder}
                      value={vitals[key]}
                      onChange={(e) => setVitals((v) => ({ ...v, [key]: e.target.value }))}
                      className={inputClass}
                    />
                  </div>
                ))}
              </div>
              <button
                type="submit"
                className="w-full rounded-md btn-primary transition-colors"
              >
                Submit Vitals
              </button>
            </form>
          </section>
        </div>
      </div>

      <section className={cardClass}>
        <h2 className="mb-3 text-sm font-semibold text-text-primary">Referral Tracking</h2>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-border">
                {['Patient', 'Referred To', 'Facility', 'Date', 'Status'].map((col) => (
                  <th
                    key={col}
                    className="pb-2 pr-4 text-left text-xs font-semibold text-text-muted last:pr-0"
                  >
                    {col}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {REFERRALS.map((r) => (
                <tr key={r.id} className="hover:bg-bg-hover transition-colors">
                  <td className="whitespace-nowrap py-2.5 pr-4 font-medium text-text-primary">
                    {r.patient}
                  </td>
                  <td className="whitespace-nowrap py-2.5 pr-4 text-text-secondary">
                    {r.referredTo}
                  </td>
                  <td className="whitespace-nowrap py-2.5 pr-4 text-text-secondary">
                    {r.facility}
                  </td>
                  <td className="whitespace-nowrap py-2.5 pr-4">
                    <MonoValue size="xs" className="text-text-muted">
                      {formatDate(r.date)}
                    </MonoValue>
                  </td>
                  <td className="py-2.5">
                    <StatusBadge label={r.status} variant={referralVariant[r.status]} dot />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  )
}
