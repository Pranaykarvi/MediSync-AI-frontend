'use client'

import { use, useState } from 'react'
import Link from 'next/link'
import {
  MapPin,
  Phone,
  AlertTriangle,
  User,
  Heart,
} from 'lucide-react'

import { PageHeader } from '@/components/layout/page-header'
import { MonoValue } from '@/components/ui/mono-value'
import { StatusBadge } from '@/components/ui/status-badge'
import { VitalsGrid } from '@/components/clinical/vitals-grid'
import { ConfidenceGauge } from '@/components/clinical/confidence-gauge'
import { cn } from '@/lib/utils/cn'

// ─── Types ────────────────────────────────────────────────────────────────────

type TabId = 'overview' | 'cases' | 'labs' | 'medications'

interface CaseRecord {
  id: string
  caseId: string
  date: string
  chiefComplaint: string
  diagnosis: string
  icd: string
  outcome: string
  doctor: string
}

interface LabSeries {
  label: string
  subtitle: string
  unit: string
  points: { period: string; value: number }[]
  status: 'Improving' | 'Stable' | 'Worsening'
  currentValue: number
  minForScale: number
  maxForScale: number
}

interface Medication {
  drug: string
  dose: string
  frequency: string
  prescribedFor: string
  startDate: string
}

// ─── Static Data ──────────────────────────────────────────────────────────────

const CASE_HISTORY: CaseRecord[] = [
  {
    id: 'c1',
    caseId: 'CASE-2025-00012',
    date: 'Jan 10, 2025',
    chiefComplaint: 'Acute hypertensive episode',
    diagnosis: 'Hypertensive urgency',
    icd: 'I16.0',
    outcome: 'Resolved',
    doctor: 'Dr. Priya Sharma',
  },
  {
    id: 'c2',
    caseId: 'CASE-2024-01247',
    date: 'Nov 22, 2024',
    chiefComplaint: 'Poorly controlled T2DM',
    diagnosis: 'Type 2 Diabetes Mellitus uncontrolled',
    icd: 'E11.9',
    outcome: 'Ongoing management',
    doctor: 'Dr. Anand Kumar',
  },
  {
    id: 'c3',
    caseId: 'CASE-2024-00892',
    date: 'Aug 5, 2024',
    chiefComplaint: 'Chest pain on exertion',
    diagnosis: 'Stable angina ruled out, GERD',
    icd: 'K21.0',
    outcome: 'Resolved',
    doctor: 'Dr. Priya Sharma',
  },
  {
    id: 'c4',
    caseId: 'CASE-2024-00341',
    date: 'Mar 14, 2024',
    chiefComplaint: 'Fever and dysuria',
    diagnosis: 'UTI',
    icd: 'N39.0',
    outcome: 'Resolved',
    doctor: 'Dr. Meghna Iyer',
  },
  {
    id: 'c5',
    caseId: 'CASE-2023-01102',
    date: 'Oct 3, 2023',
    chiefComplaint: 'Routine hypertension follow-up',
    diagnosis: 'HTN controlled',
    icd: 'I10',
    outcome: 'Stable',
    doctor: 'Dr. Anand Kumar',
  },
]

const LAB_SERIES: LabSeries[] = [
  {
    label: 'HbA1c',
    subtitle: 'Last 6 months trend',
    unit: '%',
    points: [
      { period: 'Apr', value: 9.1 },
      { period: 'Jul', value: 8.6 },
      { period: 'Oct', value: 7.9 },
      { period: 'Jan', value: 8.2 },
    ],
    status: 'Improving',
    currentValue: 8.2,
    minForScale: 6,
    maxForScale: 11,
  },
  {
    label: 'Fasting Blood Glucose',
    subtitle: 'Last 6 months',
    unit: 'mg/dL',
    points: [
      { period: 'Apr', value: 188 },
      { period: 'Jul', value: 168 },
      { period: 'Oct', value: 156 },
      { period: 'Jan', value: 142 },
    ],
    status: 'Improving',
    currentValue: 142,
    minForScale: 80,
    maxForScale: 220,
  },
  {
    label: 'Creatinine',
    subtitle: 'Last 12 months',
    unit: 'mg/dL',
    points: [
      { period: 'Apr', value: 0.88 },
      { period: 'Jul', value: 0.92 },
      { period: 'Oct', value: 0.85 },
      { period: 'Jan', value: 0.9 },
    ],
    status: 'Stable',
    currentValue: 0.9,
    minForScale: 0.5,
    maxForScale: 1.5,
  },
  {
    label: 'Blood Pressure (Systolic)',
    subtitle: 'Last 6 months',
    unit: 'mmHg',
    points: [
      { period: 'Apr', value: 148 },
      { period: 'Jul', value: 142 },
      { period: 'Oct', value: 134 },
      { period: 'Jan', value: 128 },
    ],
    status: 'Improving',
    currentValue: 128,
    minForScale: 90,
    maxForScale: 180,
  },
]

const MEDICATIONS: Medication[] = [
  { drug: 'Amlodipine', dose: '5mg', frequency: 'OD', prescribedFor: 'Hypertension', startDate: 'Oct 2022' },
  { drug: 'Metformin', dose: '500mg', frequency: 'BD', prescribedFor: 'Type 2 DM', startDate: 'Mar 2021' },
  { drug: 'Losartan', dose: '50mg', frequency: 'OD', prescribedFor: 'Hypertension', startDate: 'Oct 2022' },
  { drug: 'Atorvastatin', dose: '10mg', frequency: 'HS', prescribedFor: 'Dyslipidaemia', startDate: 'Jun 2023' },
  { drug: 'Aspirin', dose: '75mg', frequency: 'OD', prescribedFor: 'Cardiovascular prophylaxis', startDate: 'Jun 2023' },
]

// ─── Helper: Outcome Badge Variant ────────────────────────────────────────────

function outcomeVariant(outcome: string): 'success' | 'warning' | 'info' | 'muted' {
  if (outcome === 'Resolved') return 'success'
  if (outcome === 'Stable') return 'info'
  if (outcome === 'Ongoing management') return 'warning'
  return 'muted'
}

// ─── Main Component ────────────────────────────────────────────────────────────

export default function PatientProfilePage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params)
  const [activeTab, setActiveTab] = useState<TabId>('overview')

  const tabs: { id: TabId; label: string }[] = [
    { id: 'overview', label: 'Overview' },
    { id: 'cases', label: 'Case History' },
    { id: 'labs', label: 'Lab Trends' },
    { id: 'medications', label: 'Medications' },
  ]

  // Suppress unused variable warning for id — used for data fetch in real impl
  void id

  return (
    <div className="p-6">
      <PageHeader
        title="Patient Profile"
        subtitle="Longitudinal clinical record"
      />

      {/* Demographics Header */}
      <div className="bg-[var(--color-bg-surface)] border border-[var(--color-border)] rounded-lg p-5 mb-6">
        <div className="flex flex-col lg:flex-row lg:items-start justify-between gap-4">
          {/* Left: Identity */}
          <div>
            <h2 className="text-2xl font-semibold text-[var(--color-text-primary)]">
              Meena Krishnamurthy
            </h2>
            <MonoValue size="sm" className="text-[var(--color-text-muted)] mt-0.5">
              ABHA: 56789123456
            </MonoValue>
            <div className="flex flex-wrap items-center gap-2 mt-3">
              <span className="inline-flex items-center px-2.5 py-1 rounded-md text-sm bg-[var(--color-bg-elevated)] border border-[var(--color-border)] text-[var(--color-text-secondary)]">
                45F
              </span>
              <StatusBadge label="B+" variant="info" />
            </div>
          </div>

          {/* Right: Contact & Location */}
          <div className="space-y-1.5 text-sm text-[var(--color-text-secondary)]">
            <div className="flex items-center gap-2">
              <MapPin className="h-4 w-4 text-[var(--color-text-muted)] shrink-0" aria-hidden />
              <span>Chennai, Tamil Nadu · Urban</span>
            </div>
            <div className="flex items-center gap-2">
              <span className="text-[var(--color-text-muted)] text-xs w-4 shrink-0">Lang</span>
              <span>Tamil, English</span>
            </div>
            <div className="flex items-center gap-2">
              <Phone className="h-4 w-4 text-[var(--color-text-muted)] shrink-0" aria-hidden />
              <MonoValue size="sm">+91-98765-43210</MonoValue>
            </div>
            <div className="flex items-center gap-2">
              <User className="h-4 w-4 text-[var(--color-text-muted)] shrink-0" aria-hidden />
              <span>Rajan Krishnamurthy (Husband) ·{' '}
                <MonoValue size="sm">+91-87654-32109</MonoValue>
              </span>
            </div>
          </div>
        </div>

        {/* Bottom: Conditions & Allergy */}
        <div className="mt-4 pt-4 border-t border-[var(--color-border)] flex flex-wrap items-center gap-2">
          <span className="inline-flex items-center px-2 py-0.5 rounded border text-xs font-medium bg-red-500/10 text-red-400 border-red-500/20">
            HTN
          </span>
          <span className="inline-flex items-center px-2 py-0.5 rounded border text-xs font-medium bg-amber-500/10 text-amber-400 border-amber-500/20">
            DM
          </span>
          <span className="h-3.5 w-px bg-[var(--color-border)] mx-1" />
          <span className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded border text-xs font-medium bg-red-500/10 text-red-400 border-red-500/20">
            <AlertTriangle className="h-3 w-3" aria-hidden />
            Allergy: Penicillin
          </span>
        </div>
      </div>

      {/* Tab Navigation */}
      <div className="flex gap-1 mb-6 border-b border-[var(--color-border)]">
        {tabs.map((tab) => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id)}
            className={cn(
              'px-4 py-2.5 text-sm font-medium border-b-2 -mb-px transition-colors',
              activeTab === tab.id
                ? 'border-[var(--color-primary)] text-[var(--color-primary)]'
                : 'border-transparent text-[var(--color-text-muted)] hover:text-[var(--color-text-secondary)]'
            )}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* ── Overview Tab ── */}
      {activeTab === 'overview' && (
        <div className="space-y-6">
          {/* Vitals */}
          <section>
            <div className="flex items-baseline gap-3 mb-3">
              <h3 className="text-base font-semibold text-[var(--color-text-primary)]">
                Last Recorded Vitals
              </h3>
              <span className="text-xs text-[var(--color-text-muted)]">Jan 10, 2025 · 09:42 AM</span>
            </div>
            <VitalsGrid
              vitals={{
                bp_systolic: 128,
                bp_diastolic: 82,
                heartRate: 76,
                temperature: 37.1,
                spo2: 98,
                weight: 68,
              }}
            />
          </section>

          {/* Risk Assessment */}
          <section>
            <h3 className="text-base font-semibold text-[var(--color-text-primary)] mb-3">
              Risk Assessment
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              {/* Cardiovascular */}
              <div className="bg-[var(--color-bg-elevated)] border border-[var(--color-border)] rounded-lg p-4 flex flex-col items-center gap-2">
                <ConfidenceGauge value={28} size="md" />
                <div className="text-center">
                  <div className="text-sm font-medium text-[var(--color-text-primary)]">
                    Cardiovascular 10y
                  </div>
                  <StatusBadge label="Moderate Risk" variant="warning" className="mt-1" />
                </div>
              </div>
              {/* Diabetic Nephropathy */}
              <div className="bg-[var(--color-bg-elevated)] border border-[var(--color-border)] rounded-lg p-4 flex flex-col items-center gap-2">
                <ConfidenceGauge value={41} size="md" />
                <div className="text-center">
                  <div className="text-sm font-medium text-[var(--color-text-primary)]">
                    Diabetic Nephropathy
                  </div>
                  <span className="inline-flex items-center mt-1 px-2 py-0.5 rounded border text-xs font-medium bg-orange-500/10 text-orange-400 border-orange-500/20">
                    Elevated Risk
                  </span>
                </div>
              </div>
              {/* Hypertension Crisis */}
              <div className="bg-[var(--color-bg-elevated)] border border-[var(--color-border)] rounded-lg p-4 flex flex-col items-center gap-2">
                <ConfidenceGauge value={15} size="md" />
                <div className="text-center">
                  <div className="text-sm font-medium text-[var(--color-text-primary)]">
                    Hypertension Crisis
                  </div>
                  <StatusBadge label="Low Risk" variant="success" className="mt-1" />
                </div>
              </div>
            </div>
          </section>

          {/* Allergies */}
          <section>
            <h3 className="text-base font-semibold text-[var(--color-text-primary)] mb-3">
              Known Allergies
            </h3>
            <div className="bg-[var(--color-bg-elevated)] border-l-4 border-l-red-500 border border-[var(--color-border)] rounded-md p-4">
              <div className="flex items-start gap-3">
                <AlertTriangle className="h-5 w-5 text-red-400 shrink-0 mt-0.5" aria-hidden />
                <div>
                  <div className="font-medium text-[var(--color-text-primary)]">Penicillin</div>
                  <div className="text-sm text-[var(--color-text-muted)] mt-0.5">
                    <span className="text-red-400 font-medium">Severity:</span> Moderate
                  </div>
                  <div className="text-sm text-[var(--color-text-secondary)] mt-1">
                    Skin rash and urticaria
                  </div>
                </div>
              </div>
            </div>
          </section>

          {/* Emergency Contact */}
          <section>
            <h3 className="text-base font-semibold text-[var(--color-text-primary)] mb-3">
              Emergency Contact
            </h3>
            <div className="bg-[var(--color-bg-elevated)] border border-[var(--color-border)] rounded-lg p-4 flex items-center gap-4">
              <div className="flex h-10 w-10 items-center justify-center rounded-md bg-[var(--color-bg-surface)] border border-[var(--color-border)]">
                <Heart className="h-5 w-5 text-[var(--color-text-muted)]" aria-hidden />
              </div>
              <div>
                <div className="font-medium text-[var(--color-text-primary)]">
                  Rajan Krishnamurthy
                </div>
                <div className="text-sm text-[var(--color-text-muted)]">Husband</div>
                <MonoValue size="sm" className="text-[var(--color-text-secondary)] mt-0.5">
                  +91-87654-32109
                </MonoValue>
              </div>
            </div>
          </section>
        </div>
      )}

      {/* ── Case History Tab ── */}
      {activeTab === 'cases' && (
        <div>
          <h3 className="text-base font-semibold text-[var(--color-text-primary)] mb-4">
            Case Timeline
          </h3>
          <div className="relative">
            {/* Vertical line */}
            <div className="absolute left-3.5 top-0 bottom-0 w-px bg-[var(--color-border)]" />

            <div className="space-y-6">
              {CASE_HISTORY.map((c) => (
                <div key={c.id} className="relative flex gap-4">
                  {/* Dot */}
                  <div className="relative z-10 flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-[var(--color-bg-elevated)] border border-[var(--color-border)]">
                    <div className="h-2 w-2 rounded-full bg-[var(--color-primary)]" />
                  </div>

                  {/* Card */}
                  <div className="flex-1 bg-[var(--color-bg-elevated)] border border-[var(--color-border)] rounded-md p-4 -mt-0.5">
                    <div className="flex flex-wrap items-start justify-between gap-2 mb-2">
                      <div>
                        <MonoValue size="xs" className="text-[var(--color-text-muted)]">
                          {c.caseId}
                        </MonoValue>
                        <div className="text-xs text-[var(--color-text-muted)] mt-0.5">{c.date}</div>
                      </div>
                      <StatusBadge label={c.outcome} variant={outcomeVariant(c.outcome)} />
                    </div>

                    <div className="text-sm font-medium text-[var(--color-text-primary)] mb-1">
                      {c.chiefComplaint}
                    </div>
                    <div className="text-sm text-[var(--color-text-secondary)]">
                      {c.diagnosis}{' '}
                      <MonoValue size="xs" className="text-[var(--color-text-muted)]">
                        ({c.icd})
                      </MonoValue>
                    </div>
                    <div className="mt-2 flex items-center justify-between gap-2">
                      <span className="text-xs text-[var(--color-text-muted)]">{c.doctor}</span>
                      <Link
                        href={`/app/cases/${c.caseId.toLowerCase()}`}
                        className={cn(
                          'text-xs px-2.5 py-1 rounded-md',
                          'bg-[var(--color-bg-surface)] border border-[var(--color-border)]',
                          'text-[var(--color-text-muted)] hover:text-[var(--color-text-primary)] hover:border-[var(--color-primary)]',
                          'transition-colors'
                        )}
                      >
                        View Case
                      </Link>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* ── Lab Trends Tab ── */}
      {activeTab === 'labs' && (
        <div>
          <h3 className="text-base font-semibold text-[var(--color-text-primary)] mb-4">
            Laboratory Trends
          </h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {LAB_SERIES.map((series) => {
              const range = series.maxForScale - series.minForScale
              const statusVariant: 'warning' | 'success' | 'danger' =
                series.status === 'Improving'
                  ? 'warning'
                  : series.status === 'Stable'
                  ? 'success'
                  : 'danger'

              return (
                <div
                  key={series.label}
                  className="bg-[var(--color-bg-elevated)] border border-[var(--color-border)] rounded-lg p-5"
                >
                  <div className="flex items-start justify-between gap-2 mb-1">
                    <div>
                      <div className="text-sm font-semibold text-[var(--color-text-primary)]">
                        {series.label}
                      </div>
                      <div className="text-xs text-[var(--color-text-muted)] mt-0.5">
                        {series.subtitle}
                      </div>
                    </div>
                    <StatusBadge label={series.status} variant={statusVariant} dot />
                  </div>

                  {/* Current value */}
                  <div className="flex items-baseline gap-1 mt-3 mb-4">
                    <MonoValue size="2xl" className="font-bold text-[var(--color-text-primary)]">
                      {series.currentValue}
                    </MonoValue>
                    <span className="text-sm text-[var(--color-text-muted)]">{series.unit}</span>
                  </div>

                  {/* Sparkline bars */}
                  <div className="flex items-end gap-2">
                    {series.points.map((pt) => {
                      const pct = Math.max(
                        5,
                        Math.min(100, ((pt.value - series.minForScale) / range) * 100)
                      )
                      const isLatest = pt === series.points[series.points.length - 1]
                      return (
                        <div key={pt.period} className="flex flex-col items-center gap-1 flex-1">
                          <div className="text-xs text-[var(--color-text-muted)] tabular-nums">
                            {pt.value}
                          </div>
                          <div className="w-full bg-[var(--color-bg-surface)] rounded-sm overflow-hidden h-10 flex items-end">
                            <div
                              className={cn(
                                'w-full rounded-sm transition-all',
                                isLatest
                                  ? 'bg-[var(--color-primary)]'
                                  : 'bg-[var(--color-bg-elevated)] border border-[var(--color-border)]'
                              )}
                              style={{ height: `${pct}%` }}
                            />
                          </div>
                          <div className="text-xs text-[var(--color-text-muted)]">{pt.period}</div>
                        </div>
                      )
                    })}
                  </div>
                </div>
              )
            })}
          </div>
        </div>
      )}

      {/* ── Medications Tab ── */}
      {activeTab === 'medications' && (
        <div>
          <h3 className="text-base font-semibold text-[var(--color-text-primary)] mb-4">
            Current Medications
          </h3>

          {/* Medications Table */}
          <div className="bg-[var(--color-bg-surface)] border border-[var(--color-border)] rounded-lg overflow-hidden mb-4">
            <table className="w-full text-sm">
              <thead>
                <tr className="bg-[var(--color-bg-elevated)]">
                  {['Drug', 'Dose', 'Frequency', 'Prescribed For', 'Start Date', 'Status'].map(
                    (col) => (
                      <th
                        key={col}
                        className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wider text-[var(--color-text-muted)]"
                      >
                        {col}
                      </th>
                    )
                  )}
                </tr>
              </thead>
              <tbody>
                {MEDICATIONS.map((med, i) => (
                  <tr
                    key={i}
                    className="border-b border-[var(--color-border)] last:border-0 hover:bg-[var(--color-bg-elevated)]/50 transition-colors"
                  >
                    <td className="px-4 py-3 font-medium text-[var(--color-text-primary)]">
                      {med.drug}
                    </td>
                    <td className="px-4 py-3">
                      <MonoValue size="sm" className="text-[var(--color-text-secondary)]">
                        {med.dose}
                      </MonoValue>
                    </td>
                    <td className="px-4 py-3 text-[var(--color-text-secondary)]">
                      {med.frequency}
                    </td>
                    <td className="px-4 py-3 text-[var(--color-text-secondary)]">
                      {med.prescribedFor}
                    </td>
                    <td className="px-4 py-3 text-[var(--color-text-muted)]">{med.startDate}</td>
                    <td className="px-4 py-3">
                      <StatusBadge label="Active" variant="success" dot />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Allergy Warning */}
          <div className="bg-red-500/5 border border-red-500/30 rounded-lg p-4">
            <div className="flex items-start gap-3">
              <AlertTriangle className="h-5 w-5 text-red-400 shrink-0 mt-0.5" aria-hidden />
              <p className="text-sm text-red-400">
                <span className="font-semibold">Allergy Alert:</span> Patient is allergic to
                Penicillin-class antibiotics. Avoid prescribing Amoxicillin, Ampicillin, or any
                beta-lactam antibiotics.
              </p>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
