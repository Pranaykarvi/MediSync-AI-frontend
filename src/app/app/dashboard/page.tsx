'use client'

import Link from 'next/link'
import { ArrowUpRight, Plus, Download, Video, BarChart3, Activity, AlertTriangle, TrendingUp, Users } from 'lucide-react'
import { PageHeader } from '@/components/layout/PageHeader'
import { TriageBadge } from '@/components/clinical/TriageBadge'
import { MonoValue } from '@/components/ui/MonoValue'
import { AgentPulseRing } from '@/components/clinical/AgentPulseRing'
import { LoadingSkeleton } from '@/components/ui/LoadingSkeleton'
import { EmptyState } from '@/components/ui/EmptyState'
import { StatCard } from '@/components/ui/StatCard'
import { Panel, PanelHeader, PanelBody } from '@/components/ui/Panel'
import { useCases } from '@/hooks/useCases'
import { useAlerts } from '@/hooks/useAlerts'
import { useAnalyticsSummary } from '@/hooks/useAnalytics'
import { formatRelativeTime } from '@/lib/utils'
import { cn } from '@/lib/utils'

export default function DashboardPage() {
  const { data: cases, isLoading: casesLoading } = useCases()
  const { data: alerts, isLoading: alertsLoading } = useAlerts()
  const { data: summary, isLoading: summaryLoading } = useAnalyticsSummary()

  const runningPipelines = cases?.filter((c) => c.pipelineStatus === 'running') ?? []
  const criticalAlerts = alerts?.filter((a) => a.severity === 'critical' && a.status === 'active') ?? []
  const recentCases = [...(cases ?? [])]
    .sort((a, b) => new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime())
    .slice(0, 8)

  if (casesLoading || alertsLoading || summaryLoading) {
    return <LoadingSkeleton variant="page" />
  }

  const activeCases = cases?.filter((c) => c.status === 'active' || c.status === 'critical').length ?? 0

  return (
    <div className="space-y-8 animate-fade-in">
      <PageHeader
        eyebrow="Clinical workspace"
        title="Dashboard"
        subtitle="Real-time overview of cases, alerts, and agent pipeline activity at your facility."
        actions={
          <Link href="/app/cases/new" className="btn-primary">
            <Plus className="h-4 w-4" aria-hidden />
            New Case
          </Link>
        }
      />

      {runningPipelines.length > 0 && (
        <div className="pipeline-banner">
          <AgentPulseRing variant="dashboard" />
          <div className="min-w-0 flex-1">
            <p className="text-sm font-semibold text-primary">
              Analyzing {runningPipelines.length} case{runningPipelines.length !== 1 ? 's' : ''}
            </p>
            <p className="mt-0.5 text-xs text-text-secondary">
              8-agent pipeline running — NLP, hypothesis, lab, drug safety, and more
            </p>
          </div>
          <Link href="/app/cases" className="btn-secondary shrink-0">
            View active
          </Link>
        </div>
      )}

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          label="Active Cases"
          value={activeCases}
          hint="Currently in review or processing"
          icon={Activity}
          variant="primary"
        />
        <StatCard
          label="Cases Today"
          value={summary?.totalCasesThisMonth ? Math.round(summary.totalCasesThisMonth / 30) : 12}
          hint="Based on monthly average"
          icon={TrendingUp}
          trend={{ value: '+8% vs yesterday', positive: true }}
        />
        <StatCard
          label="Avg Confidence"
          value={`${Math.round((summary?.avgConfidenceScore ?? 0.84) * 100)}%`}
          hint="Across all agent outputs"
          icon={BarChart3}
        />
        <StatCard
          label="Critical Alerts"
          value={criticalAlerts.length}
          hint={criticalAlerts.length ? 'Requires immediate review' : 'All clear'}
          icon={AlertTriangle}
          variant={criticalAlerts.length > 0 ? 'danger' : 'default'}
        />
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        <Panel className="lg:col-span-2">
          <PanelHeader
            title="Recent Cases"
            description="Latest clinical cases sorted by activity"
            actions={
              <Link href="/app/cases" className="text-sm font-medium text-primary hover:underline">
                View all
              </Link>
            }
          />
          {recentCases.length === 0 ? (
            <PanelBody>
              <EmptyState
                title="No cases yet"
                description="Create your first case to start the multi-agent analysis pipeline."
                action={{
                  label: 'New Case',
                  onClick: () => {
                    window.location.href = '/app/cases/new'
                  },
                }}
              />
            </PanelBody>
          ) : (
            <div className="overflow-x-auto">
              <table className="data-table">
                <thead>
                  <tr>
                    <th className="pl-6">Triage</th>
                    <th>Patient</th>
                    <th>Chief Complaint</th>
                    <th>Top Candidate</th>
                    <th className="pr-6">Updated</th>
                  </tr>
                </thead>
                <tbody>
                  {recentCases.map((c) => (
                    <tr
                      key={c.id}
                      className={cn(
                        'cursor-pointer',
                        c.status === 'critical' && 'border-l-2 border-l-danger'
                      )}
                      onClick={() => {
                        window.location.href = `/app/cases/${c.id}`
                      }}
                    >
                      <td className="pl-6">
                        <TriageBadge level={c.triageLevel} size="sm" />
                      </td>
                      <td>
                        <span className="font-medium text-text-primary">{c.patientName}</span>
                        <MonoValue size="xs" color="muted" className="mt-0.5 block">
                          {c.id}
                        </MonoValue>
                      </td>
                      <td className="max-w-[220px] truncate text-text-secondary">
                        {c.chiefComplaint}
                      </td>
                      <td>
                        {c.topDiagnosis ? (
                          <div>
                            <span className="font-medium text-text-primary">{c.topDiagnosis}</span>
                            {c.topDiagnosisConfidence != null && (
                              <MonoValue size="xs" color="primary" className="mt-0.5 block">
                                {c.topDiagnosisConfidence}%
                              </MonoValue>
                            )}
                          </div>
                        ) : (
                          <span className="text-text-muted">—</span>
                        )}
                      </td>
                      <td className="pr-6">
                        <MonoValue size="xs" color="muted">
                          {formatRelativeTime(c.updatedAt)}
                        </MonoValue>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </Panel>

        <div className="space-y-6">
          <Panel>
            <PanelHeader title="Active Alerts" description={`${(alerts ?? []).filter((a) => a.status === 'active').length} require attention`} />
            <PanelBody className="space-y-3">
              {(alerts ?? []).slice(0, 5).map((alert) => (
                <div
                  key={alert.id}
                  className={cn(
                    'alert-item',
                    alert.severity === 'critical' && 'alert-item--critical'
                  )}
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <p className="text-sm font-medium leading-snug text-text-primary">
                        {alert.message}
                      </p>
                      <p className="mt-1 text-xs text-text-secondary">{alert.patientName}</p>
                    </div>
                    <MonoValue size="xs" color="muted" className="shrink-0">
                      {formatRelativeTime(alert.triggeredAt)}
                    </MonoValue>
                  </div>
                  <Link
                    href="/app/alerts"
                    className="mt-2.5 inline-flex text-xs font-medium text-primary hover:underline"
                  >
                    Review alert →
                  </Link>
                </div>
              ))}
            </PanelBody>
          </Panel>

          <Panel>
            <PanelHeader title="Quick Actions" />
            <PanelBody className="space-y-2">
              {[
                { href: '/app/cases/new', label: 'New Case', icon: Plus, primary: true },
                { href: '/app/patients', label: 'Patient Registry', icon: Users, primary: false },
                { href: '/app/telemedicine', label: 'Schedule Teleconsult', icon: Video, primary: false },
                { href: '/app/analytics', label: 'View Analytics', icon: BarChart3, primary: false },
              ].map(({ href, label, icon: Icon, primary }) => (
                <Link
                  key={href}
                  href={href}
                  className={cn(
                    'flex w-full items-center gap-2.5 rounded-lg px-4 py-2.5 text-sm font-medium transition-all duration-fast',
                    primary
                      ? 'btn-primary justify-start'
                      : 'btn-secondary justify-start border-transparent bg-bg-elevated/50 hover:bg-bg-hover'
                  )}
                >
                  <Icon className="h-4 w-4 shrink-0" aria-hidden />
                  <span className="flex-1 text-left">{label}</span>
                  <ArrowUpRight className="h-3.5 w-3.5 opacity-40" aria-hidden />
                </Link>
              ))}
            </PanelBody>
          </Panel>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
        {[
          { label: 'Agent Pipeline', value: 'All 8 agents operational', ok: true },
          { label: 'Last Model Update', value: 'Jul 1, 2026', ok: true },
          { label: 'ABDM Sync', value: '2 min ago', ok: true },
        ].map((item) => (
          <div key={item.label} className="flex items-center gap-3 rounded-xl border border-border-subtle bg-bg-surface/80 px-4 py-3.5 backdrop-blur-sm">
            <span
              className={cn(
                'relative flex h-2.5 w-2.5 shrink-0',
                item.ok && 'before:absolute before:inset-0 before:animate-pulse before:rounded-full before:bg-success/40'
              )}
            >
              <span className={cn('relative h-2.5 w-2.5 rounded-full', item.ok ? 'bg-success' : 'bg-warning')} />
            </span>
            <div className="min-w-0">
              <p className="text-[10px] font-semibold uppercase tracking-widest text-text-muted">{item.label}</p>
              <MonoValue size="sm" className="text-text-primary">
                {item.value}
              </MonoValue>
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}
