'use client'

import Link from 'next/link'
import {
  ArrowUpRight, Plus, Video, BarChart3, Activity, AlertTriangle, TrendingUp, Users,
} from 'lucide-react'
import {
  AreaChart, Area, BarChart, Bar, XAxis, Tooltip,
  ResponsiveContainer, type TooltipProps,
} from 'recharts'
import { PageHeader } from '@/components/layout/PageHeader'
import { TriageBadge } from '@/components/clinical/TriageBadge'
import { MonoValue } from '@/components/ui/MonoValue'
import { AgentStatusDots } from '@/components/clinical/agent-status-dots'
import { LoadingSkeleton } from '@/components/ui/LoadingSkeleton'
import { EmptyState } from '@/components/ui/EmptyState'
import { StatCard } from '@/components/ui/StatCard'
import { Panel, PanelHeader, PanelBody } from '@/components/ui/Panel'
import { VoiceQuickAction } from '@/components/voice/VoiceQuickAction'
import { useCases } from '@/hooks/useCases'
import { useAlerts } from '@/hooks/useAlerts'
import {
  useAnalyticsSummary,
  useDiagnosticAccuracy,
  useCaseVolume,
} from '@/hooks/useAnalytics'
import { formatRelativeTime } from '@/lib/utils'
import { cn } from '@/lib/utils'

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']

function shortDate(iso: string): string {
  const [, m, d] = iso.split('-')
  return `${MONTHS[Number(m) - 1]} ${Number(d)}`
}

const CHART_TOOLTIP_STYLE = {
  background: 'var(--background)',
  border: '1px solid var(--border-primary)',
  borderRadius: '8px',
  boxShadow: '0 4px 12px rgba(0, 0, 0, 0.08)',
  color: 'var(--foreground)',
  fontSize: '12px',
  padding: '8px 12px',
}

type NameType = string | number
type ValueType = string | number | (string | number)[]

function ChartTooltip({ active, payload, label, suffix = '' }: TooltipProps<ValueType, NameType> & { suffix?: string }) {
  if (!active || !payload?.length) return null
  return (
    <div style={CHART_TOOLTIP_STYLE}>
      <p className="font-mono text-[11px] text-tertiary">{label}</p>
      <p className="mt-0.5 font-mono text-sm font-semibold text-foreground">
        {payload[0].value}{suffix}
      </p>
    </div>
  )
}

export default function DashboardPage() {
  const { data: cases, isLoading: casesLoading, isError: casesError, refetch: refetchCases } = useCases()
  const { data: alerts, isLoading: alertsLoading } = useAlerts()
  const { data: summary, isLoading: summaryLoading } = useAnalyticsSummary()
  const { data: accuracySeries } = useDiagnosticAccuracy()
  const { data: volumeSeries } = useCaseVolume()

  const runningPipelines = cases?.filter((c) => c.pipelineStatus === 'running') ?? []
  const criticalAlerts = alerts?.filter((a) => a.severity === 'critical' && a.status === 'active') ?? []
  const recentCases = [...(cases ?? [])]
    .sort((a, b) => new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime())
    .slice(0, 8)

  if (casesLoading || alertsLoading || summaryLoading) {
    return <LoadingSkeleton variant="page" />
  }

  if (casesError) {
    return (
      <EmptyState
        title="Dashboard unavailable"
        description="Could not load dashboard data. The backend may be unreachable — check your connection and try again."
        action={{ label: 'Retry', onClick: () => void refetchCases() }}
      />
    )
  }

  const activeCases = cases?.filter((c) => c.status === 'active' || c.status === 'critical').length ?? 0

  const todayKey = new Date().toISOString().slice(0, 10)
  const casesToday =
    cases?.filter((c) => c.createdAt.slice(0, 10) === todayKey).length ?? 0

  const accuracyData = (accuracySeries ?? []).slice(-14).map((d) => ({
    day: shortDate(d.date),
    accuracy: Math.round(d.top1Accuracy * 1000) / 10,
  }))
  const latestAccuracy = accuracyData[accuracyData.length - 1]?.accuracy

  const volumeData = (volumeSeries ?? []).slice(-14).map((d) => ({
    day: shortDate(d.date),
    count: d.count,
  }))
  const volumeTotal = volumeData.reduce((s, d) => s + d.count, 0)

  return (
    <div className="page-layout">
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
          <AgentStatusDots />
          <div className="min-w-0 flex-1">
            <p className="text-sm font-semibold text-foreground">
              Analyzing <MonoValue size="sm">{runningPipelines.length}</MonoValue> case{runningPipelines.length !== 1 ? 's' : ''}
            </p>
            <p className="mt-0.5 text-xs text-secondary">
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
          value={casesToday}
          hint={`${summary?.totalCasesThisMonth ?? 0} this month`}
          icon={TrendingUp}
        />
        <StatCard
          label="Avg Confidence"
          value={`${Math.round((summary?.avgConfidenceScore ?? 0) * 100)}%`}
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
              <Link href="/app/cases" className="text-sm font-medium text-foreground hover:underline">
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
                    <th>Triage</th>
                    <th>Patient</th>
                    <th>Chief Complaint</th>
                    <th>Top Candidate</th>
                    <th>Updated</th>
                  </tr>
                </thead>
                <tbody>
                  {recentCases.map((c) => (
                    <tr
                      key={c.id}
                      className={cn(
                        'cursor-pointer transition-colors duration-fast',
                        c.status === 'critical' && 'row-critical'
                      )}
                      onClick={() => {
                        window.location.href = `/app/cases/${c.id}`
                      }}
                    >
                      <td>
                        <TriageBadge level={c.triageLevel} size="sm" />
                      </td>
                      <td>
                        <span className="font-medium text-foreground">{c.patientName}</span>
                        <MonoValue size="xs" color="muted" className="mt-0.5 block">
                          {c.id}
                        </MonoValue>
                      </td>
                      <td className="max-w-[220px] truncate text-secondary">
                        {c.chiefComplaint}
                      </td>
                      <td>
                        {c.topDiagnosis ? (
                          <div>
                            <span className="font-medium text-foreground">{c.topDiagnosis}</span>
                            {c.topDiagnosisConfidence != null && (
                              <MonoValue size="xs" color="primary" className="mt-0.5 block">
                                {c.topDiagnosisConfidence <= 1
                                  ? Math.round(c.topDiagnosisConfidence * 100)
                                  : Math.round(c.topDiagnosisConfidence)}%
                              </MonoValue>
                            )}
                          </div>
                        ) : (
                          <span className="text-tertiary">—</span>
                        )}
                      </td>
                      <td className="whitespace-nowrap">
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
            <PanelHeader
              title="Active Alerts"
              description={
                // PanelHeader types description as string; a ReactNode renders identically.
                (
                  <>
                    <MonoValue size="sm">
                      {(alerts ?? []).filter((a) => a.status === 'active').length}
                    </MonoValue>{' '}
                    require attention
                  </>
                ) as unknown as string
              }
            />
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
                      <p className="text-sm font-medium leading-snug text-foreground">
                        {alert.message}
                      </p>
                      <p className="mt-1 text-xs text-secondary">{alert.patientName}</p>
                    </div>
                    <MonoValue size="xs" color="muted" className="shrink-0">
                      {formatRelativeTime(alert.triggeredAt)}
                    </MonoValue>
                  </div>
                  <Link
                    href="/app/alerts"
                    className="mt-2.5 inline-flex text-xs font-medium text-foreground hover:underline"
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
              <VoiceQuickAction />
              {[
                { href: '/app/patients', label: 'Patient Registry', icon: Users },
                { href: '/app/telemedicine', label: 'Schedule Teleconsult', icon: Video },
                { href: '/app/analytics', label: 'View Analytics', icon: BarChart3 },
                { href: '/app/alerts', label: 'Review Alerts', icon: AlertTriangle },
              ].map(({ href, label, icon: Icon }) => (
                <Link
                  key={href}
                  href={href}
                  className="flex items-center gap-2 rounded-md border border-border-secondary px-3 py-2.5 text-sm text-secondary transition-colors hover:bg-surface-secondary hover:text-foreground"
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

      {/* Charts row — live analytics from the pipeline */}
      {(accuracyData.length > 0 || volumeData.length > 0) && (
        <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
          {accuracyData.length > 0 && (
            <Panel>
              <PanelHeader
                title="Diagnostic Accuracy"
                description="Top-1 accuracy — last 14 days"
              />
              <PanelBody>
                <div className="mb-4 flex items-baseline gap-2">
                  <span className="font-mono text-2xl font-bold tabular-nums text-foreground">
                    {latestAccuracy != null ? `${latestAccuracy}%` : '—'}
                  </span>
                  <span className="text-xs font-medium text-secondary">latest day</span>
                </div>
                <div className="h-[140px]">
                  <ResponsiveContainer width="100%" height="100%">
                    <AreaChart
                      data={accuracyData}
                      margin={{ top: 4, right: 0, left: 0, bottom: 0 }}
                    >
                      <XAxis
                        dataKey="day"
                        tick={{
                          fill: 'var(--text-tertiary)',
                          fontSize: 10,
                          fontFamily: 'var(--font-mono)',
                        }}
                        tickLine={false}
                        axisLine={false}
                        minTickGap={32}
                      />
                      <Tooltip content={<ChartTooltip suffix="%" />} />
                      <Area
                        type="monotone"
                        dataKey="accuracy"
                        stroke="var(--foreground)"
                        strokeWidth={2}
                        fill="var(--foreground)"
                        fillOpacity={0.08}
                        dot={false}
                        activeDot={{ r: 4, fill: 'var(--foreground)', strokeWidth: 0 }}
                      />
                    </AreaChart>
                  </ResponsiveContainer>
                </div>
              </PanelBody>
            </Panel>
          )}

          {volumeData.length > 0 && (
            <Panel>
              <PanelHeader
                title="Case Volume"
                description="Cases submitted — last 14 days"
              />
              <PanelBody>
                <div className="mb-4 flex items-baseline gap-2">
                  <span className="font-mono text-2xl font-bold tabular-nums text-foreground">
                    {volumeTotal}
                  </span>
                  <span className="text-xs font-medium text-secondary">cases in period</span>
                </div>
                <div className="h-[140px]">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart
                      data={volumeData}
                      margin={{ top: 4, right: 0, left: 0, bottom: 0 }}
                    >
                      <XAxis
                        dataKey="day"
                        tick={{
                          fill: 'var(--text-tertiary)',
                          fontSize: 10,
                          fontFamily: 'var(--font-mono)',
                        }}
                        tickLine={false}
                        axisLine={false}
                        minTickGap={32}
                      />
                      <Tooltip content={<ChartTooltip />} />
                      <Bar
                        dataKey="count"
                        fill="var(--foreground)"
                        radius={[3, 3, 0, 0]}
                        maxBarSize={20}
                      />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </PanelBody>
            </Panel>
          )}
        </div>
      )}
    </div>
  )
}
