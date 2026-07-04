'use client'

import { useState, useMemo } from 'react'
import Link from 'next/link'
import {
  Activity,
  FileText,
  Brain,
  AlertTriangle,
  Plus,
  Download,
  Video,
  ChevronUp,
  ChevronDown,
  ArrowUpDown,
  Circle,
} from 'lucide-react'

import { PageHeader } from '@/components/layout/page-header'
import { TriageBadge } from '@/components/ui/triage-badge'
import { MonoValue } from '@/components/ui/mono-value'
import { StatusBadge } from '@/components/ui/status-badge'

// ─── Types ────────────────────────────────────────────────────────────────────

interface CaseListItem {
  id: string
  patientId: string
  patientName: string
  patientAge: number
  patientGender: 'male' | 'female' | 'other'
  status: 'active' | 'closed' | 'pending_review' | 'critical'
  triageLevel: 'green' | 'yellow' | 'orange' | 'red'
  chiefComplaint: string
  topDiagnosis?: string
  topDiagnosisConfidence?: number
  assignedDoctorName: string
  department: string
  createdAt: string
  updatedAt: string
}

type SortField = keyof CaseListItem | ''
type SortDir = 'asc' | 'desc'

type StatusVariant = 'default' | 'success' | 'warning' | 'danger' | 'info' | 'muted'

// ─── Static Data ──────────────────────────────────────────────────────────────

const CASES: CaseListItem[] = [
  {
    id: 'CASE-2024-001',
    patientId: 'P-001',
    patientName: 'Rajesh Kumar',
    patientAge: 58,
    patientGender: 'male',
    status: 'critical',
    triageLevel: 'red',
    chiefComplaint: 'Severe chest pain with diaphoresis',
    topDiagnosis: 'STEMI',
    topDiagnosisConfidence: 92,
    assignedDoctorName: 'Dr. Priya Sharma',
    department: 'Cardiology',
    createdAt: '2024-12-01T08:00:00Z',
    updatedAt: '2m ago',
  },
  {
    id: 'CASE-2024-002',
    patientId: 'P-002',
    patientName: 'Sunita Devi',
    patientAge: 34,
    patientGender: 'female',
    status: 'active',
    triageLevel: 'yellow',
    chiefComplaint: 'Fever, chills, joint pain',
    topDiagnosis: 'Dengue Fever',
    topDiagnosisConfidence: 79,
    assignedDoctorName: 'Dr. Arjun Mehta',
    department: 'General Medicine',
    createdAt: '2024-12-01T07:45:00Z',
    updatedAt: '15m ago',
  },
  {
    id: 'CASE-2024-003',
    patientId: 'P-003',
    patientName: 'Mohammed Akhtar',
    patientAge: 67,
    patientGender: 'male',
    status: 'pending_review',
    triageLevel: 'orange',
    chiefComplaint: 'Progressive breathlessness, ankle swelling',
    topDiagnosis: 'Congestive Heart Failure',
    topDiagnosisConfidence: 84,
    assignedDoctorName: 'Dr. Priya Sharma',
    department: 'Cardiology',
    createdAt: '2024-12-01T07:00:00Z',
    updatedAt: '1h ago',
  },
  {
    id: 'CASE-2024-004',
    patientId: 'P-004',
    patientName: 'Lakshmi Rao',
    patientAge: 28,
    patientGender: 'female',
    status: 'active',
    triageLevel: 'green',
    chiefComplaint: 'Persistent cough, mild fever 2 weeks',
    topDiagnosis: 'Community Acquired Pneumonia',
    topDiagnosisConfidence: 68,
    assignedDoctorName: 'Dr. Arjun Mehta',
    department: 'Pulmonology',
    createdAt: '2024-12-01T06:00:00Z',
    updatedAt: '2h ago',
  },
  {
    id: 'CASE-2024-005',
    patientId: 'P-005',
    patientName: 'Vikram Singh',
    patientAge: 45,
    patientGender: 'male',
    status: 'closed',
    triageLevel: 'green',
    chiefComplaint: 'Abdominal pain post-meal',
    topDiagnosis: 'Acute Gastritis',
    topDiagnosisConfidence: 81,
    assignedDoctorName: 'Dr. Kavita Nair',
    department: 'Gastroenterology',
    createdAt: '2024-12-01T05:00:00Z',
    updatedAt: '3h ago',
  },
  {
    id: 'CASE-2024-006',
    patientId: 'P-006',
    patientName: 'Ananya Krishnan',
    patientAge: 52,
    patientGender: 'female',
    status: 'active',
    triageLevel: 'orange',
    chiefComplaint: 'Sudden onset severe headache',
    topDiagnosis: 'Subarachnoid Hemorrhage',
    topDiagnosisConfidence: 77,
    assignedDoctorName: 'Dr. Rohan Gupta',
    department: 'Neurology',
    createdAt: '2024-12-01T07:15:00Z',
    updatedAt: '45m ago',
  },
  {
    id: 'CASE-2024-007',
    patientId: 'P-007',
    patientName: 'Deepak Patel',
    patientAge: 39,
    patientGender: 'male',
    status: 'active',
    triageLevel: 'yellow',
    chiefComplaint: 'Polyuria, polydipsia, weight loss',
    topDiagnosis: 'Type 2 Diabetes Mellitus',
    topDiagnosisConfidence: 88,
    assignedDoctorName: 'Dr. Kavita Nair',
    department: 'Endocrinology',
    createdAt: '2024-12-01T07:30:00Z',
    updatedAt: '30m ago',
  },
  {
    id: 'CASE-2024-008',
    patientId: 'P-008',
    patientName: 'Meena Iyer',
    patientAge: 61,
    patientGender: 'female',
    status: 'critical',
    triageLevel: 'red',
    chiefComplaint: 'Sudden right-sided weakness, speech difficulty',
    topDiagnosis: 'Ischemic Stroke',
    topDiagnosisConfidence: 91,
    assignedDoctorName: 'Dr. Rohan Gupta',
    department: 'Neurology',
    createdAt: '2024-12-01T07:55:00Z',
    updatedAt: '5m ago',
  },
]

interface Alert {
  id: string
  severity: 'critical' | 'warning'
  patientName: string
  message: string
  time: string
}

const ALERTS: Alert[] = [
  {
    id: 'alert-1',
    severity: 'critical',
    patientName: 'Rajesh Kumar',
    message: 'Troponin elevated 60x above normal. Immediate cath lab required.',
    time: '2 min ago',
  },
  {
    id: 'alert-2',
    severity: 'critical',
    patientName: 'Meena Iyer',
    message: 'NIH Stroke Scale 18. Thrombolysis window closing in 28 minutes.',
    time: '5 min ago',
  },
  {
    id: 'alert-3',
    severity: 'warning',
    patientName: 'Mohammed Akhtar',
    message: 'BNP 920 pg/mL. Consider IV diuretics and ICU transfer.',
    time: '1 hour ago',
  },
]

interface Appointment {
  id: string
  patientName: string
  time: string
  type: 'OPD' | 'Follow-up' | 'Emergency'
}

const APPOINTMENTS: Appointment[] = [
  { id: 'apt-1', patientName: 'Priya Menon', time: '09:00 AM', type: 'OPD' },
  { id: 'apt-2', patientName: 'Harish Chandra', time: '10:30 AM', type: 'Follow-up' },
  { id: 'apt-3', patientName: 'Fatima Begum', time: '11:15 AM', type: 'Emergency' },
  { id: 'apt-4', patientName: 'Suresh Babu', time: '02:00 PM', type: 'Follow-up' },
]

// ─── Helper maps ──────────────────────────────────────────────────────────────

const STATUS_VARIANT_MAP: Record<CaseListItem['status'], StatusVariant> = {
  active: 'success',
  closed: 'muted',
  pending_review: 'warning',
  critical: 'danger',
}

const STATUS_LABEL_MAP: Record<CaseListItem['status'], string> = {
  active: 'Active',
  closed: 'Closed',
  pending_review: 'Pending Review',
  critical: 'Critical',
}

const APPOINTMENT_TYPE_VARIANT_MAP: Record<Appointment['type'], StatusVariant> = {
  OPD: 'info',
  'Follow-up': 'default',
  Emergency: 'danger',
}

// ─── Sortable column config ───────────────────────────────────────────────────

interface ColumnDef {
  key: SortField
  label: string
  sortable: boolean
}

const COLUMNS: ColumnDef[] = [
  { key: 'triageLevel', label: 'Triage', sortable: true },
  { key: 'patientName', label: 'Patient', sortable: true },
  { key: 'patientAge', label: 'Age/Sex', sortable: true },
  { key: 'chiefComplaint', label: 'Chief Complaint', sortable: false },
  { key: 'topDiagnosis', label: 'Top Diagnosis', sortable: true },
  { key: 'topDiagnosisConfidence', label: 'Confidence', sortable: true },
  { key: 'assignedDoctorName', label: 'Doctor', sortable: true },
  { key: 'updatedAt', label: 'Updated', sortable: false },
]

// ─── Sub-components ───────────────────────────────────────────────────────────

function SortIcon({
  field,
  sortField,
  sortDir,
}: {
  field: SortField
  sortField: SortField
  sortDir: SortDir
}) {
  if (sortField !== field) {
    return <ArrowUpDown className="h-3 w-3 opacity-40" />
  }
  return sortDir === 'asc' ? (
    <ChevronUp className="h-3 w-3" />
  ) : (
    <ChevronDown className="h-3 w-3" />
  )
}

function StatCard({
  icon,
  label,
  value,
  subtitle,
  subtitleClassName,
  className,
  valueNode,
}: {
  icon: React.ReactNode
  label: string
  value?: string | number
  subtitle: string
  subtitleClassName?: string
  className?: string
  valueNode?: React.ReactNode
}) {
  return (
    <div
      className={`rounded-xl border bg-[var(--color-bg-surface)] p-5 flex flex-col gap-3 ${className ?? ''}`}
    >
      <div className="flex items-center justify-between">
        <span className="text-sm text-[var(--color-text-muted)]">{label}</span>
        <span className="text-[var(--color-text-muted)]">{icon}</span>
      </div>
      {valueNode ?? (
        <span className="text-3xl font-bold text-[var(--color-text-primary)]">{value}</span>
      )}
      <span className={`text-xs ${subtitleClassName ?? 'text-[var(--color-text-muted)]'}`}>
        {subtitle}
      </span>
    </div>
  )
}

function PanelCard({
  title,
  children,
}: {
  title: string
  children: React.ReactNode
}) {
  return (
    <div className="rounded-xl border border-[var(--color-border)] bg-[var(--color-bg-surface)] p-4">
      <h2 className="text-sm font-semibold text-[var(--color-text-primary)] mb-3">{title}</h2>
      {children}
    </div>
  )
}

// ─── Page ─────────────────────────────────────────────────────────────────────

export default function DashboardPage() {
  const [sortField, setSortField] = useState<SortField>('updatedAt')
  const [sortDir, setSortDir] = useState<SortDir>('asc')

  const currentDate = new Date().toLocaleDateString('en-IN', {
    weekday: 'long',
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  })

  function handleSort(field: SortField) {
    if (!field) return
    if (sortField === field) {
      setSortDir((prev) => (prev === 'asc' ? 'desc' : 'asc'))
    } else {
      setSortField(field)
      setSortDir('asc')
    }
  }

  const sortedCases = useMemo(() => {
    if (!sortField) return CASES
    return [...CASES].sort((a, b) => {
      const aVal = a[sortField as keyof CaseListItem]
      const bVal = b[sortField as keyof CaseListItem]

      if (aVal === undefined && bVal === undefined) return 0
      if (aVal === undefined) return 1
      if (bVal === undefined) return -1

      let cmp = 0
      if (typeof aVal === 'number' && typeof bVal === 'number') {
        cmp = aVal - bVal
      } else {
        cmp = String(aVal).localeCompare(String(bVal))
      }

      return sortDir === 'asc' ? cmp : -cmp
    })
  }, [sortField, sortDir])

  return (
    <div className="flex flex-col gap-6 p-6">
      {/* Page Header */}
      <PageHeader title="Dashboard" subtitle={currentDate} />

      {/* Stats Row */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard
          icon={<Activity className="h-5 w-5" />}
          label="Active Cases"
          value={47}
          subtitle="↑12 from yesterday"
          subtitleClassName="text-xs text-emerald-400"
        />
        <StatCard
          icon={<FileText className="h-5 w-5" />}
          label="Cases Today"
          value={23}
          subtitle="Updated 2 min ago"
        />
        <StatCard
          icon={<Brain className="h-5 w-5" />}
          label="Avg Confidence"
          subtitle="7-day average"
          valueNode={
            <MonoValue size="3xl" className="text-[var(--color-text-primary)]">
              84.7%
            </MonoValue>
          }
        />
        <StatCard
          icon={<AlertTriangle className="h-5 w-5" />}
          label="Critical Alerts"
          value={3}
          subtitle="Requires attention"
          subtitleClassName="text-xs text-red-400"
          className="bg-red-500/10 border-red-500/20"
        />
      </div>

      {/* Main Content */}
      <div className="grid grid-cols-1 lg:grid-cols-[1fr_340px] gap-6">
        {/* Left Column */}
        <div className="flex flex-col gap-4">
          {/* Cases Table */}
          <div className="rounded-xl border border-[var(--color-border)] bg-[var(--color-bg-surface)] overflow-hidden">
            <div className="p-4 pb-0">
              <h2 className="text-sm font-semibold text-[var(--color-text-primary)] mb-3">
                Recent Cases
              </h2>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="bg-[var(--color-bg-elevated)]">
                    {COLUMNS.map((col) => (
                      <th
                        key={col.key ?? col.label}
                        className="px-4 py-3 text-left text-xs font-medium text-[var(--color-text-muted)] whitespace-nowrap"
                      >
                        {col.sortable ? (
                          <button
                            onClick={() => handleSort(col.key)}
                            className="inline-flex items-center gap-1 hover:text-[var(--color-text-primary)] transition-colors"
                          >
                            {col.label}
                            <SortIcon
                              field={col.key}
                              sortField={sortField}
                              sortDir={sortDir}
                            />
                          </button>
                        ) : (
                          col.label
                        )}
                      </th>
                    ))}
                    <th className="px-4 py-3 text-left text-xs font-medium text-[var(--color-text-muted)]">
                      Action
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {sortedCases.map((c) => (
                    <tr
                      key={c.id}
                      className="border-b border-[var(--color-border-muted)] hover:bg-[var(--color-bg-elevated)] transition-colors"
                    >
                      {/* Triage */}
                      <td className="px-4 py-3">
                        <TriageBadge level={c.triageLevel} size="sm" />
                      </td>
                      {/* Patient */}
                      <td className="px-4 py-3 whitespace-nowrap">
                        <div className="font-medium text-[var(--color-text-primary)]">
                          {c.patientName}
                        </div>
                        <div className="text-xs text-[var(--color-text-muted)]">
                          <StatusBadge
                            label={STATUS_LABEL_MAP[c.status]}
                            variant={STATUS_VARIANT_MAP[c.status]}
                            dot
                          />
                        </div>
                      </td>
                      {/* Age/Sex */}
                      <td className="px-4 py-3 whitespace-nowrap text-[var(--color-text-secondary)]">
                        {c.patientAge}
                        {c.patientGender === 'male' ? 'M' : c.patientGender === 'female' ? 'F' : 'O'}
                      </td>
                      {/* Chief Complaint */}
                      <td className="px-4 py-3 max-w-[200px]">
                        <span
                          className="text-[var(--color-text-secondary)] line-clamp-2"
                          title={c.chiefComplaint}
                        >
                          {c.chiefComplaint}
                        </span>
                      </td>
                      {/* Top Diagnosis */}
                      <td className="px-4 py-3 whitespace-nowrap text-[var(--color-text-primary)]">
                        {c.topDiagnosis ?? '—'}
                      </td>
                      {/* Confidence */}
                      <td className="px-4 py-3 whitespace-nowrap">
                        {c.topDiagnosisConfidence !== undefined ? (
                          <MonoValue size="sm">{c.topDiagnosisConfidence.toFixed(1)}%</MonoValue>
                        ) : (
                          <span className="text-[var(--color-text-muted)]">—</span>
                        )}
                      </td>
                      {/* Doctor */}
                      <td className="px-4 py-3 whitespace-nowrap text-[var(--color-text-secondary)]">
                        {c.assignedDoctorName}
                      </td>
                      {/* Updated */}
                      <td className="px-4 py-3 whitespace-nowrap text-[var(--color-text-muted)]">
                        {c.updatedAt}
                      </td>
                      {/* Action */}
                      <td className="px-4 py-3 whitespace-nowrap">
                        <Link
                          href={`/app/cases/${c.id}`}
                          className="inline-flex items-center px-3 py-1 rounded-md text-xs font-medium border border-[var(--color-border)] bg-[var(--color-bg-elevated)] text-[var(--color-text-primary)] hover:border-[var(--color-primary)] hover:text-[var(--color-primary)] transition-colors"
                        >
                          View
                        </Link>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* Quick Actions */}
          <div className="flex flex-wrap items-center gap-3">
            <Link
              href="/app/cases/new"
              className="inline-flex items-center gap-2 px-4 py-2 rounded-md text-sm font-medium bg-[var(--color-primary)] text-white hover:bg-[var(--color-primary-hover)] transition-colors"
            >
              <Plus className="h-4 w-4" />
              New Case
            </Link>
            <button className="inline-flex items-center gap-2 px-4 py-2 rounded-md text-sm font-medium border border-[var(--color-border)] bg-[var(--color-bg-elevated)] text-[var(--color-text-primary)] hover:border-[var(--color-primary)] transition-colors">
              <Download className="h-4 w-4" />
              Import from ABDM
            </button>
            <button className="inline-flex items-center gap-2 px-4 py-2 rounded-md text-sm font-medium border border-[var(--color-border)] bg-[var(--color-bg-elevated)] text-[var(--color-text-primary)] hover:border-[var(--color-primary)] transition-colors">
              <Video className="h-4 w-4" />
              Schedule Teleconsult
            </button>
          </div>
        </div>

        {/* Right Sidebar */}
        <div className="flex flex-col gap-4">
          {/* Active Alerts */}
          <PanelCard title="Active Alerts">
            <div className="flex flex-col gap-1">
              {ALERTS.map((alert) => (
                <div
                  key={alert.id}
                  className={`flex flex-col border-l-2 pl-3 py-2 mb-2 last:mb-0 ${
                    alert.severity === 'critical' ? 'border-red-500' : 'border-amber-500'
                  }`}
                >
                  <span className="text-sm font-medium text-[var(--color-text-primary)]">
                    {alert.patientName}
                  </span>
                  <span className="text-xs text-[var(--color-text-secondary)] mt-0.5">
                    {alert.message}
                  </span>
                  <span className="text-xs text-[var(--color-text-muted)] mt-1">{alert.time}</span>
                </div>
              ))}
            </div>
          </PanelCard>

          {/* Today's Appointments */}
          <PanelCard title="Today's Appointments">
            <div className="flex flex-col gap-2">
              {APPOINTMENTS.map((apt) => (
                <div
                  key={apt.id}
                  className="flex items-center justify-between py-2 border-b border-[var(--color-border-muted)] last:border-b-0"
                >
                  <div className="flex flex-col">
                    <span className="text-sm font-medium text-[var(--color-text-primary)]">
                      {apt.patientName}
                    </span>
                    <span className="text-xs text-[var(--color-text-muted)]">{apt.time}</span>
                  </div>
                  <StatusBadge
                    label={apt.type}
                    variant={APPOINTMENT_TYPE_VARIANT_MAP[apt.type]}
                    dot
                  />
                </div>
              ))}
            </div>
          </PanelCard>

          {/* System Health */}
          <PanelCard title="System Health">
            <ul className="flex flex-col gap-3">
              <li className="flex items-center justify-between">
                <span className="text-xs text-[var(--color-text-muted)]">Pipeline Status</span>
                <span className="inline-flex items-center gap-1.5 text-xs font-medium text-[var(--color-success)]">
                  <Circle className="h-2 w-2 fill-current" />
                  Operational
                </span>
              </li>
              <li className="flex items-center justify-between">
                <span className="text-xs text-[var(--color-text-muted)]">Model Version</span>
                <span className="text-xs font-medium text-[var(--color-primary)]">GPT-4o</span>
              </li>
              <li className="flex items-center justify-between">
                <span className="text-xs text-[var(--color-text-muted)]">Last Sync</span>
                <span className="text-xs font-medium text-[var(--color-text-muted)]">2 min ago</span>
              </li>
              <li className="flex items-center justify-between">
                <span className="text-xs text-[var(--color-text-muted)]">Agent Uptime</span>
                <span className="text-xs font-medium text-[var(--color-success)]">99.8%</span>
              </li>
            </ul>
          </PanelCard>
        </div>
      </div>
    </div>
  )
}
