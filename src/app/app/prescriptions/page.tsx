'use client'

import { useMemo, useState } from 'react'
import Link from 'next/link'
import { ChevronDown, Eye, FileText, Plus, Printer } from 'lucide-react'
import { PageHeader } from '@/components/layout/PageHeader'
import { MonoValue } from '@/components/ui/MonoValue'
import { StatusBadge } from '@/components/ui/StatusBadge'
import { LoadingSkeleton } from '@/components/ui/LoadingSkeleton'
import { EmptyState } from '@/components/ui/EmptyState'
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

  return (
    <div className="space-y-6">
      <PageHeader
        title="Prescriptions"
        subtitle="Manage and issue patient prescriptions"
        actions={
          <Link
            href="/app/prescriptions/new"
            className="inline-flex items-center gap-2 rounded-md btn-primary transition-colors duration-fast"
          >
            <Plus className="h-4 w-4" aria-hidden />
            New Prescription
          </Link>
        }
      />

      <div className="flex flex-wrap items-center gap-3">
        <div className="relative">
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value as StatusFilter)}
            aria-label="Filter by status"
            className="appearance-none rounded-md border border-border bg-bg-elevated py-2 pl-3 pr-9 text-sm text-text-primary focus:outline-none focus:border-border-focus"
          >
            {STATUS_OPTIONS.map((opt) => (
              <option key={opt.value || 'all'} value={opt.value}>
                {opt.label}
              </option>
            ))}
          </select>
          <ChevronDown className="pointer-events-none absolute right-2.5 top-1/2 h-4 w-4 -translate-y-1/2 text-text-muted" />
        </div>
        <span className="text-sm text-text-muted">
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
        <div className="overflow-hidden rounded-xl border border-border bg-bg-surface">
          <div className="overflow-x-auto">
            <table className="w-full min-w-[760px] border-collapse text-sm">
              <thead>
                <tr className="border-b border-border bg-bg-elevated text-left text-xs font-medium uppercase tracking-wide text-text-muted">
                  {['Patient', 'Diagnosis', 'Drugs', 'Issued', 'Status', 'Actions'].map((h) => (
                    <th key={h} className="px-4 py-3">
                      {h}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {sorted.map((rx) => (
                  <tr
                    key={rx.id}
                    className="border-b border-border-subtle transition-colors hover:bg-bg-hover last:border-0"
                  >
                    <td className="px-4 py-3">
                      <p className="font-medium text-text-primary">{rx.patientName}</p>
                      <p className="mt-0.5 text-xs text-text-muted">{rx.doctorName}</p>
                    </td>
                    <td className="px-4 py-3">
                      <p className="text-text-secondary">{rx.diagnosisName}</p>
                      <MonoValue size="xs" className="text-text-muted">
                        {rx.diagnosisIcdCode}
                      </MonoValue>
                    </td>
                    <td className="px-4 py-3">
                      <MonoValue className="text-text-primary">{rx.drugs.length}</MonoValue>
                      <span className="ml-1 text-text-muted">drug{rx.drugs.length === 1 ? '' : 's'}</span>
                    </td>
                    <td className="px-4 py-3">
                      <MonoValue className="text-text-secondary">
                        {formatDate(rx.issuedAt)}
                      </MonoValue>
                      <p className="mt-0.5">
                        <MonoValue size="xs" className="text-text-muted">
                          {rx.id}
                        </MonoValue>
                      </p>
                    </td>
                    <td className="px-4 py-3">
                      <StatusBadge
                        label={statusLabel(rx.status)}
                        variant={statusVariant(rx.status)}
                        dot
                      />
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex gap-2">
                        <button
                          type="button"
                          className="inline-flex items-center gap-1 rounded-md border border-border bg-bg-elevated px-2.5 py-1.5 text-xs text-text-secondary hover:text-text-primary transition-colors"
                        >
                          <Printer className="h-3.5 w-3.5" aria-hidden />
                          Print
                        </button>
                        <button
                          type="button"
                          className="inline-flex items-center gap-1 rounded-md border border-border bg-bg-elevated px-2.5 py-1.5 text-xs text-text-secondary hover:text-text-primary transition-colors"
                        >
                          <Eye className="h-3.5 w-3.5" aria-hidden />
                          View
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  )
}
