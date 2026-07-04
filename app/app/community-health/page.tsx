'use client'

// Community Health Worker Dashboard (ASHA/ANM operations)

import { useState } from 'react'
import { MapPin, User, Calendar, CheckCircle2, Activity, RefreshCw } from 'lucide-react'
import { PageHeader } from '@/components/layout/page-header'
import { MonoValue } from '@/components/ui/mono-value'
import { StatusBadge } from '@/components/ui/status-badge'

// ─── Types ────────────────────────────────────────────────────────────────────

interface Patient {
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

interface VitalsForm {
  patientSearch: string
  bpSystolic: string
  bpDiastolic: string
  heartRate: string
  temperature: string
  spo2: string
  weight: string
}

// ─── Static data ──────────────────────────────────────────────────────────────

const PATIENTS: Patient[] = [
  { id: 'p1', name: 'Rajesh Kumar',   age: 58, gender: 'M', village: 'Village Pali',    status: 'critical',  lastVisited: '3 days ago' },
  { id: 'p2', name: 'Sunita Devi',    age: 34, gender: 'F', village: 'Village Khed',    status: 'followup',  lastVisited: '1 day ago'  },
  { id: 'p3', name: 'Mohammed Baig',  age: 45, gender: 'M', village: 'Village Rania',   status: 'critical',  lastVisited: '5 days ago' },
  { id: 'p4', name: 'Priya Devi',     age: 28, gender: 'F', village: 'Village Barmer',  status: 'followup',  lastVisited: '2 days ago' },
  { id: 'p5', name: 'Lakshmi Rao',    age: 62, gender: 'F', village: 'Village Sojat',   status: 'followup',  lastVisited: '4 days ago' },
  { id: 'p6', name: 'Arjun Khanna',   age: 39, gender: 'M', village: 'Village Nagaur',  status: 'stable',    lastVisited: '7 days ago' },
  { id: 'p7', name: 'Vikas Tomar',    age: 52, gender: 'M', village: 'Village Didwana', status: 'stable',    lastVisited: '6 days ago' },
  { id: 'p8', name: 'Neha Sharma',    age: 31, gender: 'F', village: 'Village Merta',   status: 'stable',    lastVisited: '8 days ago' },
]

const HOME_VISITS: HomeVisit[] = [
  { id: 'v1', patientName: 'Rajesh Kumar',  address: 'Pali Village',   reason: 'Malaria follow-up',         priority: 'High',     due: '2026-07-04' },
  { id: 'v2', patientName: 'Mohammed Baig', address: 'Rania Village',  reason: 'TB medication check',        priority: 'Critical', due: '2026-07-04' },
  { id: 'v3', patientName: 'Priya Devi',    address: 'Barmer Village', reason: 'Antenatal checkup',          priority: 'High',     due: '2026-07-05' },
  { id: 'v4', patientName: 'Lakshmi Rao',   address: 'Sojat Village',  reason: 'Hypertension monitoring',   priority: 'Medium',   due: '2026-07-06' },
]

const REFERRALS: Referral[] = [
  { id: 'r1', patient: 'Rajesh Kumar',  referredTo: 'Dr. Priya Sharma',  facility: 'District Hospital Pali',       date: '2026-07-01', status: 'Accepted'  },
  { id: 'r2', patient: 'Sunita Devi',   referredTo: 'Dr. Arjun Mehta',   facility: 'PHC Khed',                     date: '2026-06-30', status: 'Completed' },
  { id: 'r3', patient: 'Mohammed Baig', referredTo: 'Dr. Rohan Gupta',   facility: 'TB Centre Nagaur',             date: '2026-07-02', status: 'Pending'   },
  { id: 'r4', patient: 'Priya Devi',    referredTo: 'Gynaecologist',      facility: 'Medical College Jodhpur',      date: '2026-06-28', status: 'Completed' },
  { id: 'r5', patient: 'Lakshmi Rao',   referredTo: 'Cardiologist',       facility: 'Apollo Jodhpur',               date: '2026-07-03', status: 'Pending'   },
]

// ─── Helper maps ──────────────────────────────────────────────────────────────

const statusVariant: Record<Patient['status'], 'danger' | 'warning' | 'success'> = {
  critical: 'danger',
  followup: 'warning',
  stable:   'success',
}

const statusLabel: Record<Patient['status'], string> = {
  critical: 'Critical',
  followup: 'Followup',
  stable:   'Stable',
}

const priorityVariant: Record<HomeVisit['priority'], 'danger' | 'warning' | 'info'> = {
  Critical: 'danger',
  High:     'warning',
  Medium:   'info',
}

const referralVariant: Record<Referral['status'], 'success' | 'info' | 'warning'> = {
  Completed: 'success',
  Accepted:  'info',
  Pending:   'warning',
}

// ─── SVG Map component ────────────────────────────────────────────────────────

function FieldMap() {
  const zones = [
    { id: 'A', x: 20,  y: 20,  w: 160, h: 120, label: 'Zone A' },
    { id: 'B', x: 220, y: 20,  w: 160, h: 120, label: 'Zone B' },
    { id: 'C', x: 20,  y: 160, w: 160, h: 120, label: 'Zone C' },
    { id: 'D', x: 220, y: 160, w: 160, h: 120, label: 'Zone D' },
  ]

  type DotColor = '#EF4444' | '#F59E0B' | '#10B981'

  const dots: { cx: number; cy: number; color: DotColor; initials: string }[] = [
    { cx: 60,  cy: 55,  color: '#EF4444', initials: 'RK' },
    { cx: 140, cy: 95,  color: '#F59E0B', initials: 'SD' },
    { cx: 270, cy: 45,  color: '#EF4444', initials: 'MB' },
    { cx: 350, cy: 90,  color: '#F59E0B', initials: 'PD' },
    { cx: 55,  cy: 210, color: '#F59E0B', initials: 'LR' },
    { cx: 130, cy: 250, color: '#10B981', initials: 'AK' },
    { cx: 260, cy: 200, color: '#10B981', initials: 'VT' },
    { cx: 355, cy: 245, color: '#10B981', initials: 'NS' },
  ]

  return (
    <div className="space-y-3">
      <svg
        width="100%"
        viewBox="0 0 400 300"
        xmlns="http://www.w3.org/2000/svg"
        className="rounded-lg overflow-hidden"
      >
        {/* Background */}
        <rect width="400" height="300" fill="#0A0F1E" />

        {/* Zone rectangles */}
        {zones.map((z) => (
          <g key={z.id}>
            <rect
              x={z.x}
              y={z.y}
              width={z.w}
              height={z.h}
              fill="#3B82F6"
              fillOpacity={0.08}
              stroke="#3B82F6"
              strokeOpacity={0.3}
              strokeWidth={1}
              rx={4}
            />
            <text
              x={z.x + 8}
              y={z.y + 18}
              fill="#3B82F6"
              fillOpacity={0.6}
              fontSize={11}
              fontFamily="Inter, sans-serif"
              fontWeight={600}
            >
              {z.label}
            </text>
          </g>
        ))}

        {/* Patient dots */}
        {dots.map((d) => (
          <g key={d.initials}>
            <circle cx={d.cx} cy={d.cy} r={14} fill={d.color} fillOpacity={0.18} />
            <circle cx={d.cx} cy={d.cy} r={10} fill={d.color} fillOpacity={0.9} />
            <text
              x={d.cx}
              y={d.cy + 4}
              textAnchor="middle"
              fill="#0A0F1E"
              fontSize={7}
              fontFamily="Inter, sans-serif"
              fontWeight={700}
            >
              {d.initials}
            </text>
          </g>
        ))}
      </svg>

      {/* Legend */}
      <div className="flex items-center gap-5 flex-wrap">
        {[
          { color: '#EF4444', label: 'Critical' },
          { color: '#F59E0B', label: 'Needs Followup' },
          { color: '#10B981', label: 'Stable' },
        ].map(({ color, label }) => (
          <div key={label} className="flex items-center gap-1.5">
            <span
              className="inline-block h-2.5 w-2.5 rounded-full"
              style={{ backgroundColor: color }}
            />
            <span className="text-xs text-[var(--color-text-secondary)]">{label}</span>
          </div>
        ))}
      </div>
    </div>
  )
}

// ─── Assigned Patients Panel ──────────────────────────────────────────────────

function AssignedPatientsPanel() {
  return (
    <div className="rounded-xl border border-[var(--color-border)] bg-[var(--color-bg-surface)] p-4">
      <div className="flex items-center gap-2 mb-3">
        <User className="h-4 w-4 text-[var(--color-text-secondary)]" />
        <h2 className="text-sm font-semibold text-[var(--color-text-primary)]">Assigned Patients</h2>
        <span className="ml-auto text-xs text-[var(--color-text-muted)]">{PATIENTS.length} total</span>
      </div>
      <div className="overflow-y-auto max-h-64 space-y-2 pr-1">
        {PATIENTS.map((p) => (
          <div
            key={p.id}
            className="flex items-center gap-3 rounded-lg border border-[var(--color-border)] bg-[var(--color-bg-elevated)] px-3 py-2"
          >
            <div className="min-w-0 flex-1">
              <div className="flex items-baseline gap-1.5 flex-wrap">
                <span className="text-sm font-medium text-[var(--color-text-primary)] truncate">{p.name}</span>
                <span className="text-xs text-[var(--color-text-muted)] shrink-0">{p.age}{p.gender}</span>
              </div>
              <div className="flex items-center gap-1 mt-0.5">
                <MapPin className="h-3 w-3 text-[var(--color-text-muted)] shrink-0" />
                <span className="text-xs text-[var(--color-text-muted)] truncate">{p.village}</span>
              </div>
            </div>
            <div className="flex flex-col items-end gap-1 shrink-0">
              <StatusBadge label={statusLabel[p.status]} variant={statusVariant[p.status]} dot />
              <div className="flex items-center gap-1.5">
                <span className="text-xs text-[var(--color-text-muted)]">{p.lastVisited}</span>
                <button className="rounded border border-[var(--color-border)] px-2 py-0.5 text-xs text-[var(--color-text-secondary)] hover:border-[var(--color-primary)] hover:text-[var(--color-primary)] transition-colors">
                  Visit
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}

// ─── Pending Home Visits Panel ────────────────────────────────────────────────

function PendingVisitsPanel() {
  return (
    <div className="rounded-xl border border-[var(--color-border)] bg-[var(--color-bg-surface)] p-4">
      <div className="flex items-center gap-2 mb-3">
        <Calendar className="h-4 w-4 text-[var(--color-text-secondary)]" />
        <h2 className="text-sm font-semibold text-[var(--color-text-primary)]">Pending Home Visits</h2>
        <span className="ml-auto text-xs text-[var(--color-text-muted)]">{HOME_VISITS.length} pending</span>
      </div>
      <div className="space-y-2">
        {HOME_VISITS.map((v) => (
          <div
            key={v.id}
            className="rounded-lg border border-[var(--color-border)] bg-[var(--color-bg-elevated)] px-3 py-2.5 space-y-1.5"
          >
            <div className="flex items-start justify-between gap-2">
              <div>
                <p className="text-sm font-medium text-[var(--color-text-primary)]">{v.patientName}</p>
                <div className="flex items-center gap-1 mt-0.5">
                  <MapPin className="h-3 w-3 text-[var(--color-text-muted)] shrink-0" />
                  <span className="text-xs text-[var(--color-text-muted)]">{v.address}</span>
                </div>
              </div>
              <StatusBadge label={v.priority} variant={priorityVariant[v.priority]} dot />
            </div>
            <p className="text-xs text-[var(--color-text-secondary)]">{v.reason}</p>
            <div className="flex items-center justify-between">
              <MonoValue size="xs" className="text-[var(--color-text-muted)]">Due: {v.due}</MonoValue>
              <button className="flex items-center gap-1 rounded border border-[var(--color-border)] px-2 py-0.5 text-xs text-[var(--color-text-secondary)] hover:border-[var(--color-success)] hover:text-[var(--color-success)] transition-colors">
                <CheckCircle2 className="h-3 w-3" />
                Mark Complete
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}

// ─── Quick Vitals Submission Panel ────────────────────────────────────────────

function QuickVitalsPanel() {
  const [form, setForm] = useState<VitalsForm>({
    patientSearch: '',
    bpSystolic:    '',
    bpDiastolic:   '',
    heartRate:     '',
    temperature:   '',
    spo2:          '',
    weight:        '',
  })

  function handleChange(field: keyof VitalsForm) {
    return (e: React.ChangeEvent<HTMLInputElement>) =>
      setForm((prev) => ({ ...prev, [field]: e.target.value }))
  }

  function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()
    // TODO: wire to API
  }

  const inputClass =
    'w-full rounded-lg border border-[var(--color-border)] bg-[var(--color-bg-elevated)] px-3 py-2.5 text-lg text-[var(--color-text-primary)] placeholder:text-[var(--color-text-muted)] focus:border-[var(--color-primary)] focus:outline-none transition-colors'

  return (
    <div className="rounded-xl border border-[var(--color-border)] bg-[var(--color-bg-surface)] p-4">
      <div className="flex items-center gap-2 mb-4">
        <Activity className="h-4 w-4 text-[var(--color-text-secondary)]" />
        <h2 className="text-lg font-semibold text-[var(--color-text-primary)]">Quick Vitals Submission</h2>
      </div>
      <form onSubmit={handleSubmit} className="space-y-3">
        <div>
          <label className="block text-base font-medium text-[var(--color-text-secondary)] mb-1">
            Patient Name / ABHA ID
          </label>
          <input
            type="text"
            placeholder="Search patient or enter ABHA ID…"
            value={form.patientSearch}
            onChange={handleChange('patientSearch')}
            className={inputClass}
          />
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="block text-base font-medium text-[var(--color-text-secondary)] mb-1">
              BP Systolic (mmHg)
            </label>
            <input
              type="number"
              placeholder="120"
              value={form.bpSystolic}
              onChange={handleChange('bpSystolic')}
              className={inputClass}
            />
          </div>
          <div>
            <label className="block text-base font-medium text-[var(--color-text-secondary)] mb-1">
              BP Diastolic (mmHg)
            </label>
            <input
              type="number"
              placeholder="80"
              value={form.bpDiastolic}
              onChange={handleChange('bpDiastolic')}
              className={inputClass}
            />
          </div>
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="block text-base font-medium text-[var(--color-text-secondary)] mb-1">
              Heart Rate (bpm)
            </label>
            <input
              type="number"
              placeholder="72"
              value={form.heartRate}
              onChange={handleChange('heartRate')}
              className={inputClass}
            />
          </div>
          <div>
            <label className="block text-base font-medium text-[var(--color-text-secondary)] mb-1">
              Temperature (°C)
            </label>
            <input
              type="number"
              step="0.1"
              placeholder="36.6"
              value={form.temperature}
              onChange={handleChange('temperature')}
              className={inputClass}
            />
          </div>
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="block text-base font-medium text-[var(--color-text-secondary)] mb-1">
              SpO2 (%)
            </label>
            <input
              type="number"
              placeholder="98"
              value={form.spo2}
              onChange={handleChange('spo2')}
              className={inputClass}
            />
          </div>
          <div>
            <label className="block text-base font-medium text-[var(--color-text-secondary)] mb-1">
              Weight (kg)
            </label>
            <input
              type="number"
              step="0.1"
              placeholder="65.0"
              value={form.weight}
              onChange={handleChange('weight')}
              className={inputClass}
            />
          </div>
        </div>

        <button
          type="submit"
          className="w-full rounded-md bg-[var(--color-primary)] px-4 py-3 text-base font-semibold text-white hover:opacity-90 transition-opacity"
        >
          Submit Vitals
        </button>
      </form>
    </div>
  )
}

// ─── Referral Tracking Panel ──────────────────────────────────────────────────

function ReferralTrackingPanel() {
  return (
    <div className="rounded-xl border border-[var(--color-border)] bg-[var(--color-bg-surface)] p-4">
      <h2 className="text-sm font-semibold text-[var(--color-text-primary)] mb-3">Referral Tracking</h2>
      <div className="overflow-x-auto">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-[var(--color-border)]">
              {['Patient', 'Referred To', 'Facility', 'Date', 'Status'].map((col) => (
                <th
                  key={col}
                  className="pb-2 text-left text-xs font-semibold text-[var(--color-text-muted)] pr-4 last:pr-0"
                >
                  {col}
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-[var(--color-border)]">
            {REFERRALS.map((r) => (
              <tr key={r.id} className="hover:bg-[var(--color-bg-elevated)] transition-colors">
                <td className="py-2.5 pr-4 font-medium text-[var(--color-text-primary)] whitespace-nowrap">{r.patient}</td>
                <td className="py-2.5 pr-4 text-[var(--color-text-secondary)] whitespace-nowrap">{r.referredTo}</td>
                <td className="py-2.5 pr-4 text-[var(--color-text-secondary)] whitespace-nowrap">{r.facility}</td>
                <td className="py-2.5 pr-4 whitespace-nowrap">
                  <MonoValue size="xs" className="text-[var(--color-text-muted)]">{r.date}</MonoValue>
                </td>
                <td className="py-2.5">
                  <StatusBadge label={r.status} variant={referralVariant[r.status]} dot />
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  )
}

// ─── Page ─────────────────────────────────────────────────────────────────────

export default function CommunityHealthPage() {
  return (
    <div className="p-6 space-y-6">
      <PageHeader
        title="Community Health"
        subtitle="ASHA/ANM worker operations"
        actions={
          <button className="flex items-center gap-2 rounded-md border border-[var(--color-primary)] px-3 py-1.5 text-sm font-medium text-[var(--color-primary)] hover:bg-[var(--color-primary)]/10 transition-colors">
            <RefreshCw className="h-4 w-4" />
            Sync Field Data
          </button>
        }
      />

      {/* 2-column layout */}
      <div className="grid grid-cols-1 lg:grid-cols-[1fr_480px] gap-6">
        {/* LEFT: Area Map */}
        <div className="rounded-xl border border-[var(--color-border)] bg-[var(--color-bg-surface)] p-4">
          <div className="flex items-center gap-2 mb-4">
            <MapPin className="h-4 w-4 text-[var(--color-text-secondary)]" />
            <h2 className="text-sm font-semibold text-[var(--color-text-primary)]">
              Field Coverage Area – Sector 7, Rajasthan
            </h2>
          </div>
          <FieldMap />
        </div>

        {/* RIGHT: Three stacked panels */}
        <div className="space-y-4">
          <AssignedPatientsPanel />
          <PendingVisitsPanel />
          <QuickVitalsPanel />
        </div>
      </div>

      {/* Full-width Referral Tracking */}
      <ReferralTrackingPanel />
    </div>
  )
}
