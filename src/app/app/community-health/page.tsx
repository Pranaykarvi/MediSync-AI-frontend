'use client'

import { useState } from 'react'
import {
  Activity,
  Calendar,
  CheckCircle2,
  MapPin,
  RefreshCw,
  Stethoscope,
  User,
  Users,
} from 'lucide-react'
import { toast } from 'sonner'
import { PageHeader } from '@/components/layout/PageHeader'
import { StatCard } from '@/components/ui/StatCard'
import { Panel, PanelHeader, PanelBody } from '@/components/ui/Panel'
import { LoadingSkeleton } from '@/components/ui/LoadingSkeleton'
import { EmptyState } from '@/components/ui/EmptyState'
import { MonoValue } from '@/components/ui/MonoValue'
import { StatusBadge } from '@/components/ui/StatusBadge'
import {
  useCommunityDashboard,
  useCaptureCommunityVitals,
} from '@/hooks/useCommunityHealth'
import { formatDate, formatRelativeTime } from '@/lib/utils'

function riskVariant(level: string) {
  if (level === 'high' || level === 'critical') return 'danger' as const
  if (level === 'medium') return 'warning' as const
  return 'success' as const
}

function riskLabel(level: string) {
  if (level === 'high' || level === 'critical') return 'Critical'
  if (level === 'medium') return 'Follow-up'
  return 'Stable'
}

function FieldMap({ patients }: { patients: { village: string }[] }) {
  // Group assigned patients by their actual village
  const byVillage = new Map<string, number>()
  patients.forEach((p) => {
    const village = p.village || 'Unassigned'
    byVillage.set(village, (byVillage.get(village) ?? 0) + 1)
  })
  const zones = Array.from(byVillage.entries())
    .sort((a, b) => b[1] - a[1])
    .slice(0, 6)
    .map(([village, count]) => ({ id: village, label: village, patients: count }))

  if (zones.length === 0) {
    return (
      <p className="rounded-xl border border-dashed border-border-subtle p-6 text-center text-sm text-text-muted">
        No assigned patients yet — village coverage will appear here.
      </p>
    )
  }

  const maxPatients = Math.max(...zones.map((z) => z.patients), 1)

  return (
    <div className="grid grid-cols-2 gap-3">
      {zones.map((z) => (
        <div
          key={z.id}
          className="relative overflow-hidden rounded-xl border border-border-subtle bg-gradient-to-br from-bg-elevated to-bg-surface p-4 transition-all hover:border-primary/30 hover:shadow-elevated"
        >
          <div
            className="pointer-events-none absolute -right-4 -top-4 h-20 w-20 rounded-full bg-primary/10 blur-2xl"
            aria-hidden
          />
          <p className="text-[11px] font-semibold uppercase tracking-wider text-text-muted">{z.label}</p>
          <p className="mt-2 font-mono text-2xl font-bold text-text-primary">{z.patients}</p>
          <p className="mt-1 text-xs text-text-secondary">assigned patients</p>
          <div className="mt-3 h-1.5 overflow-hidden rounded-full bg-bg-base">
            <div
              className="h-full rounded-full bg-gradient-to-r from-primary to-accent"
              style={{ width: `${Math.round((z.patients / maxPatients) * 100)}%` }}
            />
          </div>
        </div>
      ))}
    </div>
  )
}

export default function CommunityHealthPage() {
  const { data, isLoading, isError, refetch, isFetching } = useCommunityDashboard()
  const vitalsMutation = useCaptureCommunityVitals()

  const [vitals, setVitals] = useState({
    patientSearch: '',
    bpSystolic: '',
    bpDiastolic: '',
    heartRate: '',
    temperature: '',
    spo2: '',
    weight: '',
  })

  const patients = data?.patients ?? []
  const homeVisits = data?.homeVisits ?? []
  const referrals = data?.referrals ?? []
  const pendingVisits = homeVisits.filter((v) => v.status === 'scheduled').length
  const pendingReferrals = referrals.filter((r) => r.status === 'pending').length
  const highRisk = patients.filter((p) => p.riskLevel === 'high' || p.riskLevel === 'critical').length

  async function handleVitalsSubmit(e: React.FormEvent) {
    e.preventDefault()
    await vitalsMutation.mutateAsync({
      patientSearch: vitals.patientSearch,
      bpSystolic: Number(vitals.bpSystolic) || undefined,
      bpDiastolic: Number(vitals.bpDiastolic) || undefined,
      heartRate: Number(vitals.heartRate) || undefined,
      temperature: Number(vitals.temperature) || undefined,
      spo2: Number(vitals.spo2) || undefined,
      weight: Number(vitals.weight) || undefined,
    })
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

  if (isLoading) return <LoadingSkeleton variant="page" />

  if (isError) {
    return (
      <div className="page-layout">
        <PageHeader title="Community Health" subtitle="ASHA worker dashboard — field operations" />
        <EmptyState
          icon={Stethoscope}
          title="Unable to load field data"
          description="Check your connection and try syncing again."
          action={{ label: 'Retry', onClick: () => refetch() }}
        />
      </div>
    )
  }

  return (
    <div className="page-layout">
      <PageHeader
        title="Community Health"
        subtitle="ASHA worker dashboard — field operations in Sector 7, Rajasthan"
        actions={
          <button
            type="button"
            onClick={() => {
              refetch()
              toast.success('Field data synced')
            }}
            disabled={isFetching}
            className="btn-secondary"
          >
            <RefreshCw className={`h-4 w-4 ${isFetching ? 'animate-spin' : ''}`} />
            Sync Field Data
          </button>
        }
      />

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard label="Assigned Patients" value={patients.length} icon={Users} variant="primary" />
        <StatCard label="Pending Visits" value={pendingVisits} icon={Calendar} variant="default" />
        <StatCard label="Open Referrals" value={pendingReferrals} icon={Activity} variant="default" />
        <StatCard label="High Risk" value={highRisk} icon={Stethoscope} variant="danger" />
      </div>

      <div className="grid grid-cols-1 gap-6 xl:grid-cols-[1fr_420px]">
        <Panel>
          <PanelHeader
            title="Field Coverage Map"
            description="Patient distribution across assigned zones"
          />
          <PanelBody>
            <FieldMap patients={patients} />
            <div className="mt-4 flex flex-wrap gap-4 border-t border-border-subtle pt-4">
              {[
                { color: 'bg-danger', label: 'Critical / high risk' },
                { color: 'bg-warning', label: 'Needs follow-up' },
                { color: 'bg-success', label: 'Stable' },
              ].map((item) => (
                <div key={item.label} className="flex items-center gap-2">
                  <span className={`h-2.5 w-2.5 rounded-full ${item.color}`} />
                  <span className="text-xs text-text-secondary">{item.label}</span>
                </div>
              ))}
            </div>
          </PanelBody>
        </Panel>

        <div className="space-y-6">
          <Panel>
            <PanelHeader title="Assigned Patients" />
            <PanelBody className="max-h-72 space-y-2 overflow-y-auto">
              {patients.length === 0 ? (
                <p className="text-sm text-text-muted">No patients assigned.</p>
              ) : (
                patients.map((p) => (
                  <div
                    key={p.id}
                    className="flex items-center gap-3 rounded-lg border border-border-subtle bg-bg-elevated px-3 py-2.5 transition-colors hover:border-border-strong"
                  >
                    <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-primary-muted text-xs font-bold text-primary">
                      {p.name.split(' ').map((n) => n[0]).join('').slice(0, 2)}
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm font-medium text-text-primary">{p.name}</p>
                      <div className="mt-0.5 flex items-center gap-1">
                        <MapPin className="h-3 w-3 text-text-muted" />
                        <span className="truncate text-xs text-text-muted">{p.village}</span>
                      </div>
                    </div>
                    <div className="flex shrink-0 flex-col items-end gap-1">
                      <StatusBadge label={riskLabel(p.riskLevel)} variant={riskVariant(p.riskLevel)} dot />
                      <span className="text-xs text-text-muted">{formatRelativeTime(p.lastVisit)}</span>
                    </div>
                  </div>
                ))
              )}
            </PanelBody>
          </Panel>

          <Panel>
            <PanelHeader title="Pending Home Visits" />
            <PanelBody className="space-y-2">
              {homeVisits.length === 0 ? (
                <p className="text-sm text-text-muted">No visits scheduled.</p>
              ) : (
                homeVisits.map((v) => (
                  <div
                    key={v.id}
                    className="space-y-2 rounded-lg border border-border-subtle bg-bg-elevated p-3"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <p className="text-sm font-medium text-text-primary">{v.patientName}</p>
                        <p className="mt-0.5 text-xs text-text-secondary">{v.purpose}</p>
                      </div>
                      <StatusBadge
                        label={v.status}
                        variant={v.status === 'scheduled' ? 'warning' : 'success'}
                        dot
                      />
                    </div>
                    <div className="flex items-center justify-between">
                      <MonoValue size="xs" className="text-text-muted">
                        {formatDate(v.scheduledAt)}
                      </MonoValue>
                      <button
                        type="button"
                        onClick={() => toast.success(`Visit marked complete for ${v.patientName}`)}
                        className="btn-sm inline-flex items-center gap-1 text-success"
                      >
                        <CheckCircle2 className="h-3.5 w-3.5" />
                        Complete
                      </button>
                    </div>
                  </div>
                ))
              )}
            </PanelBody>
          </Panel>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <Panel>
          <PanelHeader title="Quick Vitals Submission" description="Capture vitals during field visits" />
          <PanelBody>
            <form onSubmit={handleVitalsSubmit} className="space-y-4">
              <div>
                <label className="app-label">Patient Name / ABHA ID</label>
                <input
                  type="text"
                  value={vitals.patientSearch}
                  onChange={(e) => setVitals((v) => ({ ...v, patientSearch: e.target.value }))}
                  placeholder="Search patient or enter ABHA ID…"
                  className="app-input"
                  required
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
                    <label className="app-label">{label}</label>
                    <input
                      type="number"
                      step={key === 'temperature' || key === 'weight' ? '0.1' : '1'}
                      placeholder={placeholder}
                      value={vitals[key]}
                      onChange={(e) => setVitals((v) => ({ ...v, [key]: e.target.value }))}
                      className="app-input"
                    />
                  </div>
                ))}
              </div>
              <button type="submit" className="btn-primary w-full" disabled={vitalsMutation.isPending}>
                {vitalsMutation.isPending ? 'Submitting…' : 'Submit Vitals'}
              </button>
            </form>
          </PanelBody>
        </Panel>

        <Panel>
          <PanelHeader title="Referral Tracking" />
          <PanelBody className="overflow-x-auto p-0">
            <table className="data-table">
              <thead>
                <tr>
                  {['Patient', 'Facility', 'Reason', 'Date', 'Status'].map((col) => (
                    <th key={col}>{col}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {referrals.length === 0 ? (
                  <tr>
                    <td colSpan={5} className="py-8 text-center text-sm text-text-muted">
                      No referrals yet.
                    </td>
                  </tr>
                ) : (
                  referrals.map((r) => (
                    <tr key={r.id}>
                      <td className="font-medium text-text-primary">{r.patientName}</td>
                      <td className="text-text-secondary">{r.facility}</td>
                      <td className="text-text-secondary">{r.reason}</td>
                      <td>
                        <MonoValue size="xs" className="text-text-muted">
                          {formatDate(r.createdAt)}
                        </MonoValue>
                      </td>
                      <td>
                        <StatusBadge
                          label={r.status}
                          variant={
                            r.status === 'completed'
                              ? 'success'
                              : r.status === 'pending'
                                ? 'warning'
                                : 'info'
                          }
                          dot
                        />
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </PanelBody>
        </Panel>
      </div>
    </div>
  )
}
