'use client'

import { useMemo, useState } from 'react'
import Link from 'next/link'
import { Plus, Search, ChevronUp, ChevronDown, FolderSearch } from 'lucide-react'
import { PageHeader } from '@/components/layout/PageHeader'
import { TriageBadge } from '@/components/clinical/TriageBadge'
import { MonoValue } from '@/components/ui/MonoValue'
import { StatusBadge } from '@/components/ui/StatusBadge'
import { LoadingSkeleton } from '@/components/ui/LoadingSkeleton'
import { EmptyState } from '@/components/ui/EmptyState'
import { useCases } from '@/hooks/useCases'
import { useCurrentUser } from '@/hooks/useCurrentUser'
import { AssignDoctorControl } from '@/components/clinical/AssignDoctorControl'
import { cn, formatRelativeTime, formatConfidence } from '@/lib/utils'
import type { CaseListItem, PipelineStatus, TriageLevel } from '@/types/case'

type SortDir = 'asc' | 'desc'
type SortField = keyof CaseListItem

const TRIAGE_ORDER: Record<TriageLevel, number> = {
  red: 4,
  orange: 3,
  yellow: 2,
  green: 1,
}

const INPUT_CLASS = 'app-input h-10'

function genderLabel(gender: CaseListItem['patientGender']): string {
  if (gender === 'male') return 'M'
  if (gender === 'female') return 'F'
  return 'O'
}

function pipelineVariant(status: PipelineStatus) {
  const map = {
    idle: 'muted',
    running: 'info',
    complete: 'success',
    error: 'danger',
  } as const
  return map[status]
}

function pipelineLabel(status: PipelineStatus): string {
  const map: Record<PipelineStatus, string> = {
    idle: 'Idle',
    running: 'Running',
    complete: 'Complete',
    error: 'Error',
  }
  return map[status]
}

function compareCases(a: CaseListItem, b: CaseListItem, field: SortField, dir: SortDir): number {
  let cmp = 0

  if (field === 'triageLevel') {
    cmp = TRIAGE_ORDER[a.triageLevel] - TRIAGE_ORDER[b.triageLevel]
  } else if (field === 'topDiagnosisConfidence') {
    const aVal = a.topDiagnosisConfidence ?? -1
    const bVal = b.topDiagnosisConfidence ?? -1
    cmp = aVal - bVal
  } else if (field === 'updatedAt' || field === 'createdAt') {
    cmp = new Date(a[field]).getTime() - new Date(b[field]).getTime()
  } else {
    const aVal = a[field]
    const bVal = b[field]
    if (aVal === undefined && bVal === undefined) cmp = 0
    else if (aVal === undefined) cmp = 1
    else if (bVal === undefined) cmp = -1
    else if (typeof aVal === 'number' && typeof bVal === 'number') cmp = aVal - bVal
    else cmp = String(aVal).localeCompare(String(bVal))
  }

  return dir === 'asc' ? cmp : -cmp
}

interface SortableHeaderProps {
  label: string
  field: SortField
  sortField: SortField
  sortDir: SortDir
  onSort: (field: SortField) => void
}

function SortableHeader({ label, field, sortField, sortDir, onSort }: SortableHeaderProps) {
  const active = sortField === field
  return (
    <button
      type="button"
      onClick={() => onSort(field)}
      className={cn(
        'inline-flex items-center gap-1 text-xs font-medium uppercase tracking-widest transition-colors duration-fast',
        active ? 'text-foreground' : 'text-tertiary hover:text-secondary'
      )}
      aria-label={`Sort by ${label}`}
    >
      {label}
      {active ? (
        sortDir === 'asc' ? <ChevronUp className="h-3 w-3" aria-hidden /> : <ChevronDown className="h-3 w-3" aria-hidden />
      ) : (
        <ChevronDown className="h-3 w-3 opacity-30" aria-hidden />
      )}
    </button>
  )
}

export default function CasesPage() {
  const { data: cases, isLoading, isError, refetch } = useCases()
  const { data: currentUser } = useCurrentUser()
  const canAssignDoctor = currentUser?.role === 'hospital_admin' || currentUser?.role === 'front_desk'
  const [search, setSearch] = useState('')
  const [statusFilter, setStatusFilter] = useState('all')
  const [triageFilter, setTriageFilter] = useState('all')
  const [departmentFilter, setDepartmentFilter] = useState('all')
  const [sortField, setSortField] = useState<SortField>('updatedAt')
  const [sortDir, setSortDir] = useState<SortDir>('desc')

  const departments = useMemo(
    () => [...new Set((cases ?? []).map((c) => c.department))].sort(),
    [cases]
  )

  const filteredCases = useMemo(() => {
    const query = search.trim().toLowerCase()

    const filtered = (cases ?? []).filter((c) => {
      if (query) {
        const haystack = [c.patientName, c.id, c.chiefComplaint].join(' ').toLowerCase()
        if (!haystack.includes(query)) return false
      }
      if (statusFilter !== 'all' && c.status !== statusFilter) return false
      if (triageFilter !== 'all' && c.triageLevel !== triageFilter) return false
      if (departmentFilter !== 'all' && c.department !== departmentFilter) return false
      return true
    })

    return [...filtered].sort((a, b) => compareCases(a, b, sortField, sortDir))
  }, [cases, search, statusFilter, triageFilter, departmentFilter, sortField, sortDir])

  function handleSort(field: SortField) {
    if (sortField === field) {
      setSortDir((d) => (d === 'asc' ? 'desc' : 'asc'))
    } else {
      setSortField(field)
      setSortDir('desc')
    }
  }

  function clearFilters() {
    setSearch('')
    setStatusFilter('all')
    setTriageFilter('all')
    setDepartmentFilter('all')
  }

  if (isLoading) {
    return <LoadingSkeleton variant="page" />
  }

  if (isError) {
    return (
      <EmptyState
        title="Could not load cases"
        description="The case list failed to load. The backend may be unreachable — check your connection and try again."
        action={{ label: 'Retry', onClick: () => void refetch() }}
      />
    )
  }

  return (
    <div className="space-y-6 animate-fade-in">
      <PageHeader
        title="Cases"
        subtitle="Clinical case management and multi-agent pipeline"
        actions={
          <Link href="/app/cases/new" className="btn-primary" aria-label="Create new case">
            <Plus className="h-4 w-4" aria-hidden />
            New Case
          </Link>
        }
      />

      <div className="space-y-3">
        <div className="relative min-w-[220px]">
          <Search
            className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-tertiary pointer-events-none"
            aria-hidden
          />
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search patient, case ID, complaint…"
            className={cn(INPUT_CLASS, 'w-full pl-10')}
            aria-label="Search cases"
          />
        </div>

        <div className="flex flex-wrap gap-2" role="group" aria-label="Filter by status">
          {[
            { value: 'all', label: 'All' },
            { value: 'active', label: 'Active' },
            { value: 'closed', label: 'Closed' },
            { value: 'pending_review', label: 'Pending' },
            { value: 'critical', label: 'Critical' },
          ].map((opt) => (
            <button
              key={opt.value}
              type="button"
              onClick={() => setStatusFilter(opt.value)}
              className={cn(
                'rounded-lg px-3 py-1.5 text-sm transition-colors duration-fast',
                statusFilter === opt.value ? 'filter-chip-active' : 'filter-chip-inactive'
              )}
            >
              {opt.label}
            </button>
          ))}
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <div className="flex flex-wrap gap-2" role="group" aria-label="Filter by triage">
            {[
              { value: 'all', label: 'All Triage' },
              { value: 'red', label: 'Critical' },
              { value: 'orange', label: 'Semi-Critical' },
              { value: 'yellow', label: 'Urgent' },
              { value: 'green', label: 'Non-Urgent' },
            ].map((opt) => (
              <button
                key={opt.value}
                type="button"
                onClick={() => setTriageFilter(opt.value)}
                className={cn(
                  'rounded-lg px-3 py-1.5 text-sm transition-colors duration-fast',
                  triageFilter === opt.value ? 'filter-chip-active' : 'filter-chip-inactive'
                )}
              >
                {opt.label}
              </button>
            ))}
          </div>

          <div className="shrink-0">
            <select
              value={departmentFilter}
              onChange={(e) => setDepartmentFilter(e.target.value)}
              className="app-select w-auto"
              aria-label="Filter by department"
            >
              <option value="all">All Departments</option>
              {departments.map((dept) => (
                <option key={dept} value={dept}>
                  {dept}
                </option>
              ))}
            </select>
          </div>
        </div>
      </div>

      {filteredCases.length === 0 ? (
        <EmptyState
          icon={FolderSearch}
          title="No cases found"
          description="Try adjusting your filters or search query."
          action={{ label: 'Clear filters', onClick: clearFilters }}
        />
      ) : (
        <>
          <div className="panel overflow-hidden">
            <div className="overflow-x-auto">
              <table className="data-table min-w-[1100px]" aria-label="Cases table">
                <thead>
                  <tr>
                    <th className="px-4 py-3">
                      <SortableHeader label="Triage" field="triageLevel" sortField={sortField} sortDir={sortDir} onSort={handleSort} />
                    </th>
                    <th className="px-4 py-3">
                      <SortableHeader label="Case ID" field="id" sortField={sortField} sortDir={sortDir} onSort={handleSort} />
                    </th>
                    <th className="px-4 py-3">
                      <SortableHeader label="Patient" field="patientName" sortField={sortField} sortDir={sortDir} onSort={handleSort} />
                    </th>
                    <th className="px-4 py-3 text-xs font-medium uppercase tracking-widest text-tertiary">
                      Age/Gender
                    </th>
                    <th className="px-4 py-3 text-xs font-medium uppercase tracking-widest text-tertiary">
                      Chief Complaint
                    </th>
                    <th className="px-4 py-3">
                      <SortableHeader label="Top Diagnosis" field="topDiagnosis" sortField={sortField} sortDir={sortDir} onSort={handleSort} />
                    </th>
                    <th className="px-4 py-3 text-xs font-medium uppercase tracking-widest text-tertiary">
                      Pipeline
                    </th>
                    <th className="px-4 py-3">
                      <SortableHeader label="Doctor" field="assignedDoctorName" sortField={sortField} sortDir={sortDir} onSort={handleSort} />
                    </th>
                    <th className="px-4 py-3">
                      <SortableHeader label="Updated" field="updatedAt" sortField={sortField} sortDir={sortDir} onSort={handleSort} />
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {filteredCases.map((c) => (
                    <tr
                      key={c.id}
                      className={cn(
                        'transition-colors duration-fast',
                        c.status === 'critical' && 'row-critical'
                      )}
                    >
                      <td className="px-4 py-3">
                        <Link href={`/app/cases/${c.id}`} className="block" aria-label={`Open case ${c.id}`}>
                          <TriageBadge level={c.triageLevel} size="sm" showLabel={false} />
                        </Link>
                      </td>
                      <td className="px-4 py-3">
                        <Link href={`/app/cases/${c.id}`} className="hover:text-foreground">
                          <MonoValue size="xs" color="muted">
                            {c.id}
                          </MonoValue>
                        </Link>
                      </td>
                      <td className="px-4 py-3">
                        <Link href={`/app/cases/${c.id}`} className="hover:text-foreground">
                          <span className="font-medium text-foreground">{c.patientName}</span>
                        </Link>
                      </td>
                      <td className="px-4 py-3">
                        <MonoValue size="sm">
                          {c.patientAge}
                          {genderLabel(c.patientGender)}
                        </MonoValue>
                      </td>
                      <td className="px-4 py-3 text-secondary max-w-[200px] truncate" title={c.chiefComplaint}>
                        {c.chiefComplaint}
                      </td>
                      <td className="px-4 py-3 max-w-[180px]">
                        {c.topDiagnosis ? (
                          <div>
                            <span className="text-foreground">{c.topDiagnosis}</span>
                            {c.topDiagnosisConfidence != null && (
                              <MonoValue size="xs" color="primary" className="block">
                                {formatConfidence(c.topDiagnosisConfidence)}
                              </MonoValue>
                            )}
                          </div>
                        ) : (
                          <span className="text-tertiary">—</span>
                        )}
                      </td>
                      <td className="px-4 py-3">
                        <StatusBadge
                          label={pipelineLabel(c.pipelineStatus)}
                          variant={pipelineVariant(c.pipelineStatus)}
                          size="sm"
                          dot
                        />
                      </td>
                      <td className="px-4 py-3 text-secondary">
                        {canAssignDoctor ? (
                          <AssignDoctorControl
                            caseId={c.id}
                            currentDoctorName={c.assignedDoctorName}
                          />
                        ) : (
                          c.assignedDoctorName
                        )}
                      </td>
                      <td className="px-4 py-3">
                        <MonoValue size="xs" color="muted">
                          {formatRelativeTime(c.updatedAt)}
                        </MonoValue>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          <p className="text-xs text-tertiary">
            Showing <MonoValue size="xs">{filteredCases.length}</MonoValue> of{' '}
            <MonoValue size="xs">{cases?.length ?? 0}</MonoValue> cases
          </p>
        </>
      )}
    </div>
  )
}
