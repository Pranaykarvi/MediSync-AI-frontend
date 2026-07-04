'use client'

import { useMemo, useState } from 'react'
import {
  ChevronDown,
  ChevronUp,
  Download,
  Filter,
  Shield,
} from 'lucide-react'
import { PageHeader } from '@/components/layout/PageHeader'
import { MonoValue } from '@/components/ui/MonoValue'
import { StatusBadge } from '@/components/ui/StatusBadge'
import { LoadingSkeleton } from '@/components/ui/LoadingSkeleton'
import { EmptyState } from '@/components/ui/EmptyState'
import { useAuditLog } from '@/hooks/useAudit'
import type { AuditEntry } from '@/lib/api/audit'
import { formatDate } from '@/lib/utils'

type SortDir = 'asc' | 'desc'

function actionChipVariant(actionType: string) {
  const key = actionType.toLowerCase()
  if (key.includes('create') || key.includes('accepted')) return 'success' as const
  if (key.includes('update') || key.includes('modified')) return 'info' as const
  if (key.includes('delete') || key.includes('reject')) return 'danger' as const
  if (key.includes('auth') || key.includes('login')) return 'warning' as const
  return 'muted' as const
}

function roleVariant(role: string) {
  if (role === 'doctor') return 'info' as const
  if (role === 'admin') return 'danger' as const
  if (role === 'nurse') return 'success' as const
  return 'muted' as const
}

function formatTimestamp(iso: string) {
  try {
    return formatDate(iso, 'yyyy-MM-dd HH:mm:ss')
  } catch {
    return iso.replace('T', ' ').replace('Z', '')
  }
}

export default function AuditLogPage() {
  const [actorFilter, setActorFilter] = useState('')
  const [actionFilter, setActionFilter] = useState('')
  const [fromDate, setFromDate] = useState('')
  const [toDate, setToDate] = useState('')
  const [sortDir, setSortDir] = useState<SortDir>('desc')

  const filters = useMemo(
    () => ({
      actor: actorFilter || undefined,
      action: actionFilter || undefined,
      from: fromDate || undefined,
      to: toDate || undefined,
    }),
    [actorFilter, actionFilter, fromDate, toDate]
  )

  const { data: entries, isLoading, isError } = useAuditLog(filters)

  const sorted = useMemo(() => {
    const list = [...(entries ?? [])]
    list.sort((a, b) => {
      const cmp = a.timestamp.localeCompare(b.timestamp)
      return sortDir === 'desc' ? -cmp : cmp
    })
    return list
  }, [entries, sortDir])

  const actionTypes = useMemo(() => {
    const set = new Set((entries ?? []).map((e) => e.actionType))
    return ['', ...Array.from(set).sort()]
  }, [entries])

  function handleExportCSV() {
    const headers = [
      'ID',
      'Timestamp',
      'Actor',
      'Role',
      'Action',
      'Entity',
      'Description',
      'IP',
    ]
    const rows = sorted.map((e) =>
      [
        e.id,
        e.timestamp,
        e.actor,
        e.actorRole,
        e.actionType,
        e.entityType,
        `"${e.description.replace(/"/g, '""')}"`,
        e.ipAddress,
      ].join(',')
    )
    const csv = [headers.join(','), ...rows].join('\n')
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' })
    const url = URL.createObjectURL(blob)
    const anchor = document.createElement('a')
    anchor.href = url
    anchor.download = `audit-log-${new Date().toISOString().slice(0, 10)}.csv`
    anchor.click()
    URL.revokeObjectURL(url)
  }

  if (isLoading) return <LoadingSkeleton variant="page" />

  return (
    <div className="space-y-8 animate-fade-in">
      <PageHeader
        eyebrow="Compliance"
        title="Audit Log"
        subtitle="Immutable record of all system events and user actions."
        actions={
          <button
            type="button"
            onClick={handleExportCSV}
            disabled={sorted.length === 0}
            className="btn-secondary disabled:opacity-40"
          >
            <Download className="h-4 w-4" />
            Export CSV
          </button>
        }
      />

      <div className="panel rounded-xl border border-border-subtle bg-bg-surface p-5 shadow-card">
        <div className="mb-4 flex items-center gap-2">
          <Filter className="h-4 w-4 text-text-muted" />
          <span className="text-sm font-semibold text-text-primary">Filters</span>
        </div>
        <div className="flex flex-wrap items-end gap-3">
          <div className="min-w-[180px] flex-1">
            <label className="app-label">Actor</label>
            <input
              type="text"
              value={actorFilter}
              onChange={(e) => setActorFilter(e.target.value)}
              placeholder="Filter by actor…"
              className="app-input"
            />
          </div>
          <div className="min-w-[180px]">
            <label className="app-label">Action type</label>
            <div className="relative">
              <select
                value={actionFilter}
                onChange={(e) => setActionFilter(e.target.value)}
                className="app-input appearance-none pr-8"
              >
                <option value="">All actions</option>
                {actionTypes
                  .filter(Boolean)
                  .map((a) => (
                    <option key={a} value={a}>
                      {a}
                    </option>
                  ))}
              </select>
              <ChevronDown className="pointer-events-none absolute right-2 top-1/2 h-4 w-4 -translate-y-1/2 text-text-muted" />
            </div>
          </div>
          <div>
            <label className="app-label">From</label>
            <input
              type="date"
              value={fromDate}
              onChange={(e) => setFromDate(e.target.value)}
              className="app-input [color-scheme:dark]"
            />
          </div>
          <div>
            <label className="app-label">To</label>
            <input
              type="date"
              value={toDate}
              onChange={(e) => setToDate(e.target.value)}
              className="app-input [color-scheme:dark]"
            />
          </div>
          <button
            type="button"
            onClick={() => {
              setActorFilter('')
              setActionFilter('')
              setFromDate('')
              setToDate('')
            }}
            className="btn-secondary h-10"
          >
            Clear
          </button>
        </div>
      </div>

      {isError ? (
        <EmptyState
          icon={Shield}
          title="Unable to load audit log"
          description="Check your connection and try again."
        />
      ) : (
        <div className="panel overflow-hidden rounded-xl border border-border-subtle bg-bg-surface shadow-card">
          <div className="flex items-center gap-2 border-b border-border-subtle px-5 py-3.5">
            <Shield className="h-4 w-4 text-primary" />
            <span className="text-sm text-text-secondary">
              Showing <span className="font-semibold text-text-primary">{sorted.length}</span> entries
            </span>
          </div>

          <div className="overflow-x-auto">
            <table className="data-table min-w-[900px]">
              <thead>
                <tr>
                  <th>
                    <button
                      type="button"
                      onClick={() => setSortDir((d) => (d === 'desc' ? 'asc' : 'desc'))}
                      className="inline-flex items-center gap-1 hover:text-text-secondary"
                    >
                      Timestamp
                      {sortDir === 'desc' ? (
                        <ChevronDown className="h-3.5 w-3.5" />
                      ) : (
                        <ChevronUp className="h-3.5 w-3.5" />
                      )}
                    </button>
                  </th>
                  <th>Actor</th>
                  <th>Role</th>
                  <th>Action</th>
                  <th>Entity</th>
                  <th>Description</th>
                  <th>IP</th>
                </tr>
              </thead>
              <tbody>
                {sorted.length === 0 ? (
                  <tr>
                    <td colSpan={7} className="py-12 text-center text-text-muted">
                      No entries match filters
                    </td>
                  </tr>
                ) : (
                  sorted.map((entry: AuditEntry) => (
                    <tr key={entry.id}>
                      <td className="whitespace-nowrap">
                        <MonoValue size="xs" className="text-text-secondary">
                          {formatTimestamp(entry.timestamp)}
                        </MonoValue>
                      </td>
                      <td className="whitespace-nowrap font-medium text-text-primary">
                        {entry.actor}
                      </td>
                      <td className="whitespace-nowrap">
                        <StatusBadge
                          label={entry.actorRole}
                          variant={roleVariant(entry.actorRole)}
                          size="sm"
                        />
                      </td>
                      <td className="whitespace-nowrap">
                        <StatusBadge
                          label={entry.actionType}
                          variant={actionChipVariant(entry.actionType)}
                          size="sm"
                        />
                      </td>
                      <td className="whitespace-nowrap text-text-secondary">
                        {entry.entityType}
                      </td>
                      <td className="max-w-sm text-text-secondary">{entry.description}</td>
                      <td className="whitespace-nowrap">
                        <MonoValue size="xs" className="text-text-muted">
                          {entry.ipAddress}
                        </MonoValue>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  )
}
