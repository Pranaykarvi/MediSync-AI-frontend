'use client'

import React, { useState, useMemo } from 'react'
import Link from 'next/link'
import {
  Plus,
  Search,
  ChevronUp,
  ChevronDown,
  FolderSearch,
} from 'lucide-react'
import { PageHeader } from '@/components/layout/page-header'
import { TriageBadge } from '@/components/ui/triage-badge'
import { MonoValue } from '@/components/ui/mono-value'
import { StatusBadge } from '@/components/ui/status-badge'
import { EmptyState } from '@/components/ui/empty-state'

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

// ─── Mock Data ────────────────────────────────────────────────────────────────

const MOCK_CASES: CaseListItem[] = [
  {
    id: 'CASE-2024-001',
    patientId: 'PAT-001',
    patientName: 'Rajesh Kumar',
    patientAge: 58,
    patientGender: 'male',
    status: 'critical',
    triageLevel: 'red',
    chiefComplaint: 'Severe chest pain with diaphoresis',
    topDiagnosis: 'STEMI (I21.9)',
    topDiagnosisConfidence: 0.92,
    assignedDoctorName: 'Dr. Priya Sharma',
    department: 'Cardiology',
    createdAt: '2024-01-15T10:00:00Z',
    updatedAt: '2024-01-15T10:10:00Z',
  },
  {
    id: 'CASE-2024-002',
    patientId: 'PAT-002',
    patientName: 'Sunita Devi',
    patientAge: 34,
    patientGender: 'female',
    status: 'active',
    triageLevel: 'yellow',
    chiefComplaint: 'Fever with chills and joint pain for 5 days',
    topDiagnosis: 'Dengue Fever (A90)',
    topDiagnosisConfidence: 0.79,
    assignedDoctorName: 'Dr. Arjun Mehta',
    department: 'General Medicine',
    createdAt: '2024-01-15T08:30:00Z',
    updatedAt: '2024-01-15T09:45:00Z',
  },
  {
    id: 'CASE-2024-003',
    patientId: 'PAT-003',
    patientName: 'Mohammed Akhtar',
    patientAge: 67,
    patientGender: 'male',
    status: 'pending_review',
    triageLevel: 'orange',
    chiefComplaint: 'Progressive breathlessness and ankle swelling',
    topDiagnosis: 'Congestive Heart Failure (I50.9)',
    topDiagnosisConfidence: 0.84,
    assignedDoctorName: 'Dr. Priya Sharma',
    department: 'Cardiology',
    createdAt: '2024-01-15T07:00:00Z',
    updatedAt: '2024-01-15T09:00:00Z',
  },
  {
    id: 'CASE-2024-004',
    patientId: 'PAT-004',
    patientName: 'Lakshmi Rao',
    patientAge: 28,
    patientGender: 'female',
    status: 'active',
    triageLevel: 'green',
    chiefComplaint: 'Persistent cough and mild fever for 2 weeks',
    topDiagnosis: 'Community Acquired Pneumonia (J18.9)',
    topDiagnosisConfidence: 0.68,
    assignedDoctorName: 'Dr. Arjun Mehta',
    department: 'Pulmonology',
    createdAt: '2024-01-14T14:00:00Z',
    updatedAt: '2024-01-15T08:00:00Z',
  },
  {
    id: 'CASE-2024-005',
    patientId: 'PAT-005',
    patientName: 'Vikram Singh',
    patientAge: 45,
    patientGender: 'male',
    status: 'closed',
    triageLevel: 'green',
    chiefComplaint: 'Abdominal pain post-meal',
    topDiagnosis: 'Acute Gastritis (K29.1)',
    topDiagnosisConfidence: 0.81,
    assignedDoctorName: 'Dr. Kavita Nair',
    department: 'Gastroenterology',
    createdAt: '2024-01-13T11:00:00Z',
    updatedAt: '2024-01-14T15:00:00Z',
  },
  {
    id: 'CASE-2024-006',
    patientId: 'PAT-006',
    patientName: 'Ananya Krishnan',
    patientAge: 52,
    patientGender: 'female',
    status: 'active',
    triageLevel: 'orange',
    chiefComplaint: 'Sudden onset severe headache',
    topDiagnosis: 'Subarachnoid Hemorrhage (I60.9)',
    topDiagnosisConfidence: 0.77,
    assignedDoctorName: 'Dr. Rohan Gupta',
    department: 'Neurology',
    createdAt: '2024-01-15T06:30:00Z',
    updatedAt: '2024-01-15T08:45:00Z',
  },
  {
    id: 'CASE-2024-007',
    patientId: 'PAT-007',
    patientName: 'Deepak Patel',
    patientAge: 39,
    patientGender: 'male',
    status: 'active',
    triageLevel: 'yellow',
    chiefComplaint: 'Polyuria, polydipsia, weight loss 3 months',
    topDiagnosis: 'Type 2 Diabetes Mellitus (E11)',
    topDiagnosisConfidence: 0.88,
    assignedDoctorName: 'Dr. Kavita Nair',
    department: 'Endocrinology',
    createdAt: '2024-01-14T16:00:00Z',
    updatedAt: '2024-01-15T07:30:00Z',
  },
  {
    id: 'CASE-2024-008',
    patientId: 'PAT-008',
    patientName: 'Meena Iyer',
    patientAge: 61,
    patientGender: 'female',
    status: 'critical',
    triageLevel: 'red',
    chiefComplaint: 'Sudden right-sided weakness and speech difficulty',
    topDiagnosis: 'Ischemic Stroke (I63.9)',
    topDiagnosisConfidence: 0.91,
    assignedDoctorName: 'Dr. Rohan Gupta',
    department: 'Neurology',
    createdAt: '2024-01-15T09:45:00Z',
    updatedAt: '2024-01-15T09:55:00Z',
  },
  {
    id: 'CASE-2024-009',
    patientId: 'PAT-009',
    patientName: 'Arjun Reddy',
    patientAge: 33,
    patientGender: 'male',
    status: 'active',
    triageLevel: 'green',
    chiefComplaint: 'Skin rash with itching, spreading from trunk',
    topDiagnosis: 'Urticaria (L50.9)',
    topDiagnosisConfidence: 0.72,
    assignedDoctorName: 'Dr. Kavita Nair',
    department: 'Dermatology',
    createdAt: '2024-01-14T13:00:00Z',
    updatedAt: '2024-01-15T06:00:00Z',
  },
  {
    id: 'CASE-2024-010',
    patientId: 'PAT-010',
    patientName: 'Geeta Bai',
    patientAge: 71,
    patientGender: 'female',
    status: 'pending_review',
    triageLevel: 'orange',
    chiefComplaint: 'Fall at home, right hip pain, unable to walk',
    topDiagnosis: 'Intertrochanteric Fracture (S72.1)',
    topDiagnosisConfidence: 0.95,
    assignedDoctorName: 'Dr. Arjun Mehta',
    department: 'Orthopedics',
    createdAt: '2024-01-15T05:00:00Z',
    updatedAt: '2024-01-15T08:30:00Z',
  },
  {
    id: 'CASE-2024-011',
    patientId: 'PAT-011',
    patientName: 'Rohit Nair',
    patientAge: 26,
    patientGender: 'male',
    status: 'closed',
    triageLevel: 'green',
    chiefComplaint: 'Sore throat, difficulty swallowing, low-grade fever',
    topDiagnosis: 'Acute Tonsillitis (J03.9)',
    topDiagnosisConfidence: 0.82,
    assignedDoctorName: 'Dr. Priya Sharma',
    department: 'ENT',
    createdAt: '2024-01-13T09:00:00Z',
    updatedAt: '2024-01-14T12:00:00Z',
  },
  {
    id: 'CASE-2024-012',
    patientId: 'PAT-012',
    patientName: 'Kamala Devi',
    patientAge: 48,
    patientGender: 'female',
    status: 'active',
    triageLevel: 'yellow',
    chiefComplaint: 'Burning urination, frequency, lower abdominal pain',
    topDiagnosis: 'Urinary Tract Infection (N39.0)',
    topDiagnosisConfidence: 0.76,
    assignedDoctorName: 'Dr. Arjun Mehta',
    department: 'Urology',
    createdAt: '2024-01-15T07:45:00Z',
    updatedAt: '2024-01-15T09:15:00Z',
  },
]

const DEPARTMENTS = [
  'Cardiology',
  'General Medicine',
  'Pulmonology',
  'Gastroenterology',
  'Neurology',
  'Endocrinology',
  'Dermatology',
  'Orthopedics',
  'ENT',
  'Urology',
]

// ─── Helpers ──────────────────────────────────────────────────────────────────

function relativeTime(dateStr: string): string {
  const diff = Date.now() - new Date(dateStr).getTime()
  const mins = Math.floor(diff / 60000)
  if (mins < 60) return `${mins}m ago`
  const hrs = Math.floor(mins / 60)
  if (hrs < 24) return `${hrs}h ago`
  return `${Math.floor(hrs / 24)}d ago`
}

function genderLabel(gender: CaseListItem['patientGender']): string {
  if (gender === 'male') return 'M'
  if (gender === 'female') return 'F'
  return 'O'
}

function truncate(str: string, max: number): string {
  return str.length > max ? str.slice(0, max) + '…' : str
}

type StatusVariant = 'success' | 'muted' | 'warning' | 'danger'

function statusVariant(status: CaseListItem['status']): StatusVariant {
  const map: Record<CaseListItem['status'], StatusVariant> = {
    active: 'success',
    closed: 'muted',
    pending_review: 'warning',
    critical: 'danger',
  }
  return map[status]
}

function statusLabel(status: CaseListItem['status']): string {
  const map: Record<CaseListItem['status'], string> = {
    active: 'Active',
    closed: 'Closed',
    pending_review: 'Pending Review',
    critical: 'Critical',
  }
  return map[status]
}

// ─── Sort utility ─────────────────────────────────────────────────────────────

type SortDir = 'asc' | 'desc'

function compareValues(
  a: CaseListItem,
  b: CaseListItem,
  field: keyof CaseListItem,
  dir: SortDir,
): number {
  const aVal = a[field]
  const bVal = b[field]

  let cmp = 0
  if (aVal === undefined && bVal === undefined) cmp = 0
  else if (aVal === undefined) cmp = 1
  else if (bVal === undefined) cmp = -1
  else if (typeof aVal === 'number' && typeof bVal === 'number') {
    cmp = aVal - bVal
  } else {
    cmp = String(aVal).localeCompare(String(bVal))
  }

  return dir === 'asc' ? cmp : -cmp
}

// ─── Sub-components ───────────────────────────────────────────────────────────

const INPUT_CLASS =
  'bg-[var(--color-bg-elevated)] border border-[var(--color-border)] rounded-md px-3 py-2 text-sm text-[var(--color-text-primary)] focus:outline-none focus:border-[var(--color-primary)]'

interface SortableHeaderProps {
  label: string
  field: keyof CaseListItem
  sortField: keyof CaseListItem
  sortDir: SortDir
  onSort: (field: keyof CaseListItem) => void
}

function SortableHeader({
  label,
  field,
  sortField,
  sortDir,
  onSort,
}: SortableHeaderProps) {
  const active = sortField === field
  return (
    <button
      type="button"
      onClick={() => onSort(field)}
      className="inline-flex items-center gap-1 text-xs font-medium uppercase tracking-wider focus:outline-none"
      style={{ color: active ? 'var(--color-text-primary)' : 'var(--color-text-muted)' }}
    >
      {label}
      {active ? (
        sortDir === 'asc' ? (
          <ChevronUp size={12} />
        ) : (
          <ChevronDown size={12} />
        )
      ) : (
        <ChevronDown size={12} style={{ opacity: 0.3 }} />
      )}
    </button>
  )
}

// ─── Page ─────────────────────────────────────────────────────────────────────

export default function CasesPage() {
  const [search, setSearch] = useState('')
  const [statusFilter, setStatusFilter] = useState<string>('all')
  const [triageFilter, setTriageFilter] = useState<string>('all')
  const [departmentFilter, setDepartmentFilter] = useState<string>('all')
  const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set())
  const [sortField, setSortField] = useState<keyof CaseListItem>('updatedAt')
  const [sortDir, setSortDir] = useState<SortDir>('desc')

  // ── Filtering + Sorting ──────────────────────────────────────────────────────

  const filteredCases = useMemo<CaseListItem[]>(() => {
    const query = search.trim().toLowerCase()

    const filtered = MOCK_CASES.filter((c) => {
      if (query) {
        const haystack = [
          c.patientName,
          c.chiefComplaint,
          c.topDiagnosis ?? '',
        ]
          .join(' ')
          .toLowerCase()
        if (!haystack.includes(query)) return false
      }
      if (statusFilter !== 'all' && c.status !== statusFilter) return false
      if (triageFilter !== 'all' && c.triageLevel !== triageFilter) return false
      if (departmentFilter !== 'all' && c.department !== departmentFilter)
        return false
      return true
    })

    return [...filtered].sort((a, b) =>
      compareValues(a, b, sortField, sortDir),
    )
  }, [search, statusFilter, triageFilter, departmentFilter, sortField, sortDir])

  // ── Sort handler ─────────────────────────────────────────────────────────────

  function handleSort(field: keyof CaseListItem) {
    if (sortField === field) {
      setSortDir((d) => (d === 'asc' ? 'desc' : 'asc'))
    } else {
      setSortField(field)
      setSortDir('desc')
    }
  }

  // ── Checkbox handlers ────────────────────────────────────────────────────────

  function toggleRow(id: string) {
    setSelectedIds((prev) => {
      const next = new Set(prev)
      if (next.has(id)) {
        next.delete(id)
      } else {
        next.add(id)
      }
      return next
    })
  }

  const allVisibleSelected =
    filteredCases.length > 0 &&
    filteredCases.every((c) => selectedIds.has(c.id))

  const someVisibleSelected =
    !allVisibleSelected && filteredCases.some((c) => selectedIds.has(c.id))

  function toggleAll() {
    if (allVisibleSelected) {
      setSelectedIds((prev) => {
        const next = new Set(prev)
        filteredCases.forEach((c) => next.delete(c.id))
        return next
      })
    } else {
      setSelectedIds((prev) => {
        const next = new Set(prev)
        filteredCases.forEach((c) => next.add(c.id))
        return next
      })
    }
  }

  // ── Clear all filters ─────────────────────────────────────────────────────────

  function clearFilters() {
    setSearch('')
    setStatusFilter('all')
    setTriageFilter('all')
    setDepartmentFilter('all')
  }

  // ── Render ───────────────────────────────────────────────────────────────────

  return (
    <div
      className="min-h-screen p-6"
      style={{ backgroundColor: 'var(--color-bg-base)' }}
    >
      {/* Page Header */}
      <PageHeader
        title="Cases"
        subtitle="Clinical case management"
        actions={
          <Link
            href="/app/cases/new"
            className="inline-flex items-center gap-2 px-4 py-2 rounded-md bg-[var(--color-primary)] text-white text-sm font-medium hover:bg-[var(--color-primary-hover)] transition-colors"
          >
            <Plus size={16} />
            New Case
          </Link>
        }
      />

      {/* Filter Bar */}
      <div className="flex flex-wrap gap-3 mb-4 mt-6">
        {/* Search */}
        <div className="relative flex-1 min-w-[200px]">
          <Search
            size={14}
            className="absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
            style={{ color: 'var(--color-text-muted)' }}
          />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search cases..."
            className={`${INPUT_CLASS} w-full pl-9`}
          />
        </div>

        {/* Status */}
        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className={INPUT_CLASS}
        >
          <option value="all">All Statuses</option>
          <option value="active">Active</option>
          <option value="closed">Closed</option>
          <option value="pending_review">Pending Review</option>
          <option value="critical">Critical</option>
        </select>

        {/* Triage */}
        <select
          value={triageFilter}
          onChange={(e) => setTriageFilter(e.target.value)}
          className={INPUT_CLASS}
        >
          <option value="all">All Triage</option>
          <option value="red">Red</option>
          <option value="orange">Orange</option>
          <option value="yellow">Yellow</option>
          <option value="green">Green</option>
        </select>

        {/* Department */}
        <select
          value={departmentFilter}
          onChange={(e) => setDepartmentFilter(e.target.value)}
          className={INPUT_CLASS}
        >
          <option value="all">All Departments</option>
          {DEPARTMENTS.map((dept) => (
            <option key={dept} value={dept}>
              {dept}
            </option>
          ))}
        </select>
      </div>

      {/* Bulk Selection Bar */}
      {selectedIds.size > 0 && (
        <div
          className="flex items-center gap-3 mb-4 px-4 py-2 rounded-xl text-sm"
          style={{
            backgroundColor: 'var(--color-bg-elevated)',
            border: '1px solid var(--color-border)',
          }}
        >
          <span style={{ color: 'var(--color-text-primary)' }}>
            {selectedIds.size} case{selectedIds.size !== 1 ? 's' : ''} selected
          </span>
          <button
            type="button"
            onClick={() => setSelectedIds(new Set())}
            className="px-3 py-1 rounded-md text-xs font-medium transition-colors"
            style={{
              backgroundColor: 'var(--color-bg-surface)',
              color: 'var(--color-text-secondary)',
              border: '1px solid var(--color-border)',
            }}
          >
            Clear
          </button>
          <button
            type="button"
            className="px-3 py-1 rounded-md text-xs font-medium transition-colors"
            style={{
              backgroundColor: 'var(--color-bg-surface)',
              color: 'var(--color-text-secondary)',
              border: '1px solid var(--color-border)',
            }}
          >
            Bulk Export
          </button>
        </div>
      )}

      {/* Table */}
      {filteredCases.length === 0 ? (
        <EmptyState
          icon={FolderSearch}
          title="No cases found"
          description="Try adjusting your filters or search query"
          action={{ label: 'Clear filters', onClick: clearFilters }}
        />
      ) : (
        <>
          <div
            className="overflow-x-auto rounded-xl"
            style={{
              border: '1px solid var(--color-border)',
              backgroundColor: 'var(--color-bg-surface)',
            }}
          >
            <table className="w-full min-w-[1100px] border-collapse">
              <thead>
                <tr style={{ backgroundColor: 'var(--color-bg-elevated)' }}>
                  {/* Checkbox */}
                  <th className="px-4 py-3 text-left w-10">
                    <input
                      type="checkbox"
                      checked={allVisibleSelected}
                      ref={(el) => {
                        if (el) el.indeterminate = someVisibleSelected
                      }}
                      onChange={toggleAll}
                      className="cursor-pointer accent-[var(--color-primary)]"
                    />
                  </th>

                  {/* Triage */}
                  <th className="px-4 py-3 text-left">
                    <SortableHeader
                      label="Triage"
                      field="triageLevel"
                      sortField={sortField}
                      sortDir={sortDir}
                      onSort={handleSort}
                    />
                  </th>

                  {/* Patient */}
                  <th className="px-4 py-3 text-left">
                    <SortableHeader
                      label="Patient"
                      field="patientName"
                      sortField={sortField}
                      sortDir={sortDir}
                      onSort={handleSort}
                    />
                  </th>

                  {/* Age/Sex */}
                  <th
                    className="px-4 py-3 text-left text-xs font-medium uppercase tracking-wider"
                    style={{ color: 'var(--color-text-muted)' }}
                  >
                    Age/Sex
                  </th>

                  {/* Chief Complaint */}
                  <th
                    className="px-4 py-3 text-left text-xs font-medium uppercase tracking-wider"
                    style={{ color: 'var(--color-text-muted)' }}
                  >
                    Chief Complaint
                  </th>

                  {/* Top Diagnosis */}
                  <th className="px-4 py-3 text-left">
                    <SortableHeader
                      label="Top Diagnosis"
                      field="topDiagnosis"
                      sortField={sortField}
                      sortDir={sortDir}
                      onSort={handleSort}
                    />
                  </th>

                  {/* Confidence */}
                  <th className="px-4 py-3 text-left">
                    <SortableHeader
                      label="Conf."
                      field="topDiagnosisConfidence"
                      sortField={sortField}
                      sortDir={sortDir}
                      onSort={handleSort}
                    />
                  </th>

                  {/* Department */}
                  <th className="px-4 py-3 text-left">
                    <SortableHeader
                      label="Department"
                      field="department"
                      sortField={sortField}
                      sortDir={sortDir}
                      onSort={handleSort}
                    />
                  </th>

                  {/* Doctor */}
                  <th className="px-4 py-3 text-left">
                    <SortableHeader
                      label="Doctor"
                      field="assignedDoctorName"
                      sortField={sortField}
                      sortDir={sortDir}
                      onSort={handleSort}
                    />
                  </th>

                  {/* Updated */}
                  <th className="px-4 py-3 text-left">
                    <SortableHeader
                      label="Updated"
                      field="updatedAt"
                      sortField={sortField}
                      sortDir={sortDir}
                      onSort={handleSort}
                    />
                  </th>

                  {/* Status */}
                  <th
                    className="px-4 py-3 text-left text-xs font-medium uppercase tracking-wider"
                    style={{ color: 'var(--color-text-muted)' }}
                  >
                    Status
                  </th>

                  {/* Actions */}
                  <th
                    className="px-4 py-3 text-left text-xs font-medium uppercase tracking-wider"
                    style={{ color: 'var(--color-text-muted)' }}
                  >
                    Actions
                  </th>
                </tr>
              </thead>

              <tbody>
                {filteredCases.map((c) => {
                  const isSelected = selectedIds.has(c.id)
                  const diagParts = c.topDiagnosis
                    ? c.topDiagnosis.match(/^(.+?)\s*\(([^)]+)\)$/)
                    : null
                  const diagName = diagParts ? diagParts[1] : c.topDiagnosis
                  const diagCode = diagParts ? diagParts[2] : undefined

                  return (
                    <tr
                      key={c.id}
                      style={{
                        borderBottom: '1px solid var(--color-border-muted)',
                        backgroundColor: isSelected
                          ? 'color-mix(in srgb, var(--color-primary) 6%, var(--color-bg-surface))'
                          : undefined,
                      }}
                      className="hover:bg-[var(--color-bg-elevated)] transition-colors"
                    >
                      {/* Checkbox */}
                      <td className="px-4 py-3">
                        <input
                          type="checkbox"
                          checked={isSelected}
                          onChange={() => toggleRow(c.id)}
                          className="cursor-pointer accent-[var(--color-primary)]"
                        />
                      </td>

                      {/* Triage */}
                      <td className="px-4 py-3">
                        <TriageBadge level={c.triageLevel} size="sm" />
                      </td>

                      {/* Patient */}
                      <td className="px-4 py-3">
                        <div
                          className="text-sm font-medium"
                          style={{ color: 'var(--color-text-primary)' }}
                        >
                          {c.patientName}
                        </div>
                        <div
                          className="text-xs mt-0.5"
                          style={{ color: 'var(--color-text-muted)' }}
                        >
                          {c.patientId}
                        </div>
                      </td>

                      {/* Age/Sex */}
                      <td className="px-4 py-3">
                        <MonoValue size="sm">
                          {c.patientAge}
                          {genderLabel(c.patientGender)}
                        </MonoValue>
                      </td>

                      {/* Chief Complaint */}
                      <td
                        className="px-4 py-3 text-sm max-w-[200px]"
                        style={{ color: 'var(--color-text-secondary)' }}
                        title={c.chiefComplaint}
                      >
                        {truncate(c.chiefComplaint, 40)}
                      </td>

                      {/* Top Diagnosis */}
                      <td className="px-4 py-3 max-w-[180px]">
                        {diagName ? (
                          <>
                            <div
                              className="text-sm"
                              style={{ color: 'var(--color-text-primary)' }}
                            >
                              {diagName}
                            </div>
                            {diagCode && (
                              <MonoValue
                                size="xs"
                                className="mt-0.5 block"
                              >
                                {diagCode}
                              </MonoValue>
                            )}
                          </>
                        ) : (
                          <span style={{ color: 'var(--color-text-muted)' }}>
                            —
                          </span>
                        )}
                      </td>

                      {/* Confidence */}
                      <td className="px-4 py-3">
                        {c.topDiagnosisConfidence !== undefined ? (
                          <MonoValue size="sm">
                            {(c.topDiagnosisConfidence * 100).toFixed(1)}%
                          </MonoValue>
                        ) : (
                          <span style={{ color: 'var(--color-text-muted)' }}>
                            —
                          </span>
                        )}
                      </td>

                      {/* Department */}
                      <td
                        className="px-4 py-3 text-sm"
                        style={{ color: 'var(--color-text-secondary)' }}
                      >
                        {c.department}
                      </td>

                      {/* Doctor */}
                      <td
                        className="px-4 py-3 text-sm"
                        style={{ color: 'var(--color-text-secondary)' }}
                      >
                        {c.assignedDoctorName}
                      </td>

                      {/* Updated */}
                      <td className="px-4 py-3">
                        <MonoValue size="xs">{relativeTime(c.updatedAt)}</MonoValue>
                      </td>

                      {/* Status */}
                      <td className="px-4 py-3">
                        <StatusBadge
                          label={statusLabel(c.status)}
                          variant={statusVariant(c.status)}
                          size="sm"
                          dot
                        />
                      </td>

                      {/* Actions */}
                      <td className="px-4 py-3">
                        <Link
                          href={`/app/cases/${c.id}`}
                          className="inline-flex items-center px-3 py-1 rounded-md text-xs font-medium transition-colors"
                          style={{
                            backgroundColor: 'var(--color-bg-elevated)',
                            color: 'var(--color-text-secondary)',
                            border: '1px solid var(--color-border)',
                          }}
                        >
                          View
                        </Link>
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>

          {/* Row Count */}
          <p
            className="text-xs mt-3"
            style={{ color: 'var(--color-text-muted)' }}
          >
            Showing {filteredCases.length} of {MOCK_CASES.length} cases
          </p>
        </>
      )}
    </div>
  )
}
