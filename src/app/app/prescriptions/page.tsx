'use client'

import { useMemo, useState } from 'react'
import Link from 'next/link'
import { Eye, FileText, Plus, Printer } from 'lucide-react'
import { PageHeader } from '@/components/layout/PageHeader'
import { MonoValue } from '@/components/ui/MonoValue'
import { StatusBadge } from '@/components/ui/StatusBadge'
import { LoadingSkeleton } from '@/components/ui/LoadingSkeleton'
import { EmptyState } from '@/components/ui/EmptyState'
import { StatCard } from '@/components/ui/StatCard'
import { Panel, PanelHeader, PanelBody } from '@/components/ui/Panel'
import { usePrescriptions } from '@/hooks/usePrescriptions'
import { formatDate } from '@/lib/utils'
import type { Prescription } from '@/types/prescription'

type StatusFilter = '' | Prescription['status']

const STATUS_OPTIONS: { value: StatusFilter; label: string }[] = [
  { value: '', label: 'All statuses' },
  { value: 'active', label: 'Active' },
  { value: 'completed', label: 'Completed' },
  { value: 'cancelled', label: 'Cancelled' },
]

function statusVariant(status: Prescription['status']) {
  if (status === 'active') return 'success' as const
  if (status === 'completed') return 'info' as const
  return 'danger' as const
}

function statusLabel(status: Prescription['status']) {
  return status.charAt(0).toUpperCase() + status.slice(1)
}

export default function PrescriptionsPage() {
  const [statusFilter, setStatusFilter] = useState<StatusFilter>('')
  const { data: prescriptions, isLoading, isError } = usePrescriptions(
    statusFilter ? { status: statusFilter } : undefined
  )

  const sorted = useMemo(
    () =>
      [...(prescriptions ?? [])].sort(
        (a, b) => new Date(b.issuedAt).getTime() - new Date(a.issuedAt).getTime()
      ),
    [prescriptions]
  )

  if (isLoading) return <LoadingSkeleton variant="page" />

  const activeCount = sorted.filter((r) => r.status === 'active').length

  return (
    <div className="page-layout">
      <PageHeader
        title="Prescriptions"
        subtitle="Manage and issue patient prescriptions"
        actions={
          <Link
            href="/app/prescriptions/new"
            className="btn-primary inline-flex items-center gap-2"
          >
            <Plus className="h-4 w-4" aria-hidden />
            New Prescription
          </Link>
        }
      />

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <StatCard label="Total Prescriptions" value={sorted.length} icon={FileText} />
        <StatCard label="Active" value={activeCount} icon={FileText} variant="success" />
        <StatCard
          label="This Month"
          value={sorted.filter((r) => {
            const d = new Date(r.issuedAt)
            const now = new Date()
            return d.getMonth() === now.getMonth() && d.getFullYear() === now.getFullYear()
          }).length}
          icon={FileText}
          variant="primary"
        />
      </div>

      <div className="flex flex-wrap items-center gap-3">
        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value as StatusFilter)}
          aria-label="Filter by status"
          className="app-select w-auto"
        >
          {STATUS_OPTIONS.map((opt) => (
            <option key={opt.value || 'all'} value={opt.value}>
              {opt.label}
            </option>
          ))}
        </select>
        <span className="text-sm text-tertiary">
          {sorted.length} prescription{sorted.length === 1 ? '' : 's'}
        </span>
      </div>

      {isError ? (
        <EmptyState
          icon={FileText}
          title="Unable to load prescriptions"
          description="Check your connection and try again."
        />
      ) : sorted.length === 0 ? (
        <EmptyState
          icon={FileText}
          title="No prescriptions found"
          description={
            statusFilter
              ? 'No prescriptions match the selected status filter.'
              : 'Issue your first prescription to get started.'
          }
          action={{
            label: 'New Prescription',
            onClick: () => {
              window.location.href = '/app/prescriptions/new'
            },
          }}
        />
      ) : (
        <Panel>
          <PanelHeader title="Prescription Registry" description={`${sorted.length} records`} />
          <PanelBody className="overflow-x-auto p-0">
            <table className="data-table min-w-[760px]">
              <thead>
                <tr>
                  {['Patient', 'Diagnosis', 'Drugs', 'Issued', 'Status', 'Actions'].map((h) => (
                    <th key={h}>{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {sorted.map((rx) => (
                  <tr key={rx.id}>
                    <td>
                      <p className="font-medium text-foreground">{rx.patientName}</p>
                      <p className="mt-0.5 text-xs text-tertiary">{rx.doctorName}</p>
                    </td>
                    <td>
                      <p className="text-secondary">{rx.diagnosisName}</p>
                      <MonoValue size="xs" className="text-tertiary">{rx.diagnosisIcdCode}</MonoValue>
                    </td>
                    <td>
                      <MonoValue className="text-foreground">{rx.drugs.length}</MonoValue>
                      <span className="ml-1 text-tertiary">drug{rx.drugs.length === 1 ? '' : 's'}</span>
                    </td>
                    <td>
                      <MonoValue className="text-secondary">{formatDate(rx.issuedAt)}</MonoValue>
                      <p className="mt-0.5"><MonoValue size="xs" className="text-tertiary">{rx.id}</MonoValue></p>
                    </td>
                    <td>
                      <StatusBadge label={statusLabel(rx.status)} variant={statusVariant(rx.status)} dot />
                    </td>
                    <td>
                      <div className="flex gap-2">
                        <button
                          type="button"
                          className="btn-secondary btn-sm inline-flex items-center gap-1"
                          onClick={() => window.print()}
                          aria-label={`Print prescription ${rx.id}`}
                        >
                          <Printer className="h-3.5 w-3.5" aria-hidden />
                          Print
                        </button>
                        <Link
                          href={`/app/cases/${rx.caseId}`}
                          className="btn-secondary btn-sm inline-flex items-center gap-1"
                          aria-label={`View case for prescription ${rx.id}`}
                        >
                          <Eye className="h-3.5 w-3.5" aria-hidden />
                          View
                        </Link>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </PanelBody>
        </Panel>
      )}
    </div>
  )
}
