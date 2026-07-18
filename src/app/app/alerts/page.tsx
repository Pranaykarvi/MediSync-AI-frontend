'use client'

import { useState, useMemo } from 'react'
import Link from 'next/link'
import axios from 'axios'
import { useQueryClient } from '@tanstack/react-query'
import {
  AlertTriangle,
  Info,
  CheckCircle,
  ArrowUpCircle,
  ExternalLink,
  X,
  Bot,
  Bell,
} from 'lucide-react'
import { PageHeader } from '@/components/layout/PageHeader'
import { StatusBadge } from '@/components/ui/StatusBadge'
import { MonoValue } from '@/components/ui/MonoValue'
import { LoadingSkeleton } from '@/components/ui/LoadingSkeleton'
import { EmptyState } from '@/components/ui/EmptyState'
import { StatCard } from '@/components/ui/StatCard'
import { useAlerts } from '@/hooks/useAlerts'
import { useAlertStore } from '@/store/useAlertStore'
import { updateAlertStatus } from '@/lib/api/alerts'
import { EscalateDialog } from '@/components/alerts/escalate-dialog'
import { toast } from 'sonner'
import { AGENT_META } from '@/types/agent'
import { cn, formatRelativeTime } from '@/lib/utils'
import type { Alert, AlertSeverity } from '@/types/alert'
import type { AgentId } from '@/types/agent'

type TabKey = 'all' | AlertSeverity

function severityBorder(severity: AlertSeverity): string {
  if (severity === 'critical') return 'border-l-danger'
  if (severity === 'warning') return 'border-l-warning'
  return 'border-l-info'
}

function TriggerBadge({ triggeredBy }: { triggeredBy: Alert['triggeredBy'] }) {
  if (triggeredBy in AGENT_META) {
    const meta = AGENT_META[triggeredBy as AgentId]
    return (
      <span
        className="inline-flex items-center gap-1 rounded-md border px-2 py-0.5 text-xs font-medium"
        style={{
          color: meta.color,
          borderColor: `color-mix(in srgb, ${meta.color} 40%, transparent)`,
          backgroundColor: 'var(--background)',
        }}
      >
        <Bot className="h-3 w-3" aria-hidden />
        {meta.shortName} Agent
      </span>
    )
  }
  return (
    <span className="inline-flex items-center gap-1 rounded-md border border-border-secondary bg-surface-secondary px-2 py-0.5 text-xs text-secondary">
      {triggeredBy === 'ml_model' ? 'ML Model' : triggeredBy === 'rule_engine' ? 'Rule Engine' : 'System'}
    </span>
  )
}

function AlertCard({
  alert,
  onReview,
  onEscalate,
  onDismiss,
}: {
  alert: Alert
  onReview: (id: string) => void
  onEscalate: (id: string) => void
  onDismiss: (id: string) => void
}) {
  const isReviewed = alert.status === 'reviewed' || alert.status === 'escalated'
  const isDismissed = alert.status === 'dismissed'

  return (
    <article
      className={cn(
        'panel overflow-hidden border-l-[3px] p-6 transition-all duration-fast hover:border-border-primary',
        severityBorder(alert.severity),
        isDismissed && 'opacity-60'
      )}
    >
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="flex min-w-0 flex-wrap items-center gap-2">
          <StatusBadge
            label={alert.type.replace(/_/g, ' ')}
            variant={
              alert.severity === 'critical'
                ? 'danger'
                : alert.severity === 'warning'
                  ? 'warning'
                  : 'info'
            }
            size="sm"
          />
          <Link
            href={`/app/patients/${alert.patientId}`}
            className="text-sm font-semibold text-foreground hover:underline"
          >
            {alert.patientName}
          </Link>
          <MonoValue size="xs" className="text-tertiary">
            {alert.caseId}
          </MonoValue>
        </div>
        <MonoValue size="xs" className="shrink-0 text-tertiary">
          {formatRelativeTime(alert.triggeredAt)}
        </MonoValue>
      </div>

      <div className="mt-3 flex items-center gap-2">
        {alert.severity === 'critical' && (
          <AlertTriangle className="h-5 w-5 shrink-0 text-tertiary" aria-hidden />
        )}
        {alert.severity === 'warning' && (
          <AlertTriangle className="h-5 w-5 shrink-0 text-tertiary" aria-hidden />
        )}
        {alert.severity === 'info' && (
          <Info className="h-5 w-5 shrink-0 text-tertiary" aria-hidden />
        )}
        <p className="text-sm font-semibold text-foreground">{alert.message}</p>
      </div>
      <p className="mt-1 text-sm leading-relaxed text-secondary">{alert.detail}</p>

      <div className="mt-3 flex flex-wrap items-center gap-2">
        <span className="text-xs text-tertiary">Triggered by:</span>
        <TriggerBadge triggeredBy={alert.triggeredBy} />
      </div>

      <div className="mt-4 flex flex-wrap items-center gap-2 border-t border-border-secondary pt-4">
        <StatusBadge
          label={alert.status}
          variant={isDismissed ? 'muted' : isReviewed ? 'success' : 'danger'}
          dot
          size="sm"
        />
        <div className="ml-auto flex flex-wrap items-center gap-2">
          {!isReviewed && !isDismissed && (
            <button type="button" onClick={() => onReview(alert.id)} className="btn-secondary btn-sm inline-flex items-center gap-1.5">
              <CheckCircle className="h-3.5 w-3.5" aria-hidden />
              Review
            </button>
          )}
          {isReviewed && (
            <span className="inline-flex h-8 items-center gap-1.5 rounded-md border border-success/30 bg-background px-3 text-xs font-medium text-success">
              <CheckCircle className="h-3.5 w-3.5" aria-hidden />
              Reviewed
            </span>
          )}
          {!isDismissed && (
            <button
              type="button"
              onClick={() => onEscalate(alert.id)}
              className="btn-secondary btn-sm inline-flex items-center gap-1.5"
            >
              <ArrowUpCircle className="h-3.5 w-3.5" aria-hidden />
              Escalate
            </button>
          )}
          {!isDismissed && alert.status === 'active' && (
            <button
              type="button"
              onClick={() => onDismiss(alert.id)}
              disabled={alert.severity === 'critical'}
              title={
                alert.severity === 'critical'
                  ? 'Critical alerts cannot be dismissed — review or escalate instead'
                  : undefined
              }
              className="btn-secondary btn-sm inline-flex items-center gap-1.5 disabled:cursor-not-allowed disabled:opacity-50"
            >
              <X className="h-3.5 w-3.5" aria-hidden />
              Dismiss
            </button>
          )}
          <Link
            href={`/app/cases/${alert.caseId}`}
            className="inline-flex h-8 items-center gap-1.5 rounded-md border border-primary/30 px-3 text-xs font-medium text-foreground transition-colors hover:bg-surface-secondary"
          >
            <ExternalLink className="h-3.5 w-3.5" aria-hidden />
            View Case
          </Link>
        </div>
      </div>
    </article>
  )
}

export default function AlertsPage() {
  const [activeTab, setActiveTab] = useState<TabKey>('all')
  const [escalateAlertId, setEscalateAlertId] = useState<string | null>(null)
  const queryClient = useQueryClient()
  const { isLoading } = useAlerts()
  const alerts = useAlertStore((s) => s.alerts)
  const markAlertReviewed = useAlertStore((s) => s.markAlertReviewed)
  const dismissAlert = useAlertStore((s) => s.dismissAlert)

  // Refetching re-runs useAlerts, whose effect calls setAlerts and recomputes
  // unreadCriticalCount in the store.
  const refreshAlerts = () => {
    void queryClient.invalidateQueries({ queryKey: ['alerts'] })
  }

  const handleReview = (id: string) => {
    markAlertReviewed(id)
    void updateAlertStatus(id, 'reviewed')
      .catch(() => toast.error('Failed to mark alert as reviewed'))
      .finally(refreshAlerts)
  }

  const handleEscalate = (id: string) => {
    setEscalateAlertId(id)
  }

  const handleEscalateConfirm = async (note: string) => {
    if (!escalateAlertId) return
    try {
      await updateAlertStatus(escalateAlertId, 'escalated', note || undefined)
    } catch (err) {
      toast.error('Failed to escalate alert')
      throw err
    } finally {
      refreshAlerts()
    }
  }

  const handleDismiss = (id: string) => {
    const alert = alerts.find((a) => a.id === id)
    if (alert?.severity === 'critical') {
      toast.error('Critical alerts cannot be dismissed — review or escalate instead')
      return
    }
    dismissAlert(id)
    void updateAlertStatus(id, 'dismissed')
      .catch((err: unknown) => {
        if (axios.isAxiosError(err) && err.response?.status === 400) {
          toast.error('Critical alerts cannot be dismissed — review or escalate instead')
        } else {
          toast.error('Failed to dismiss alert')
        }
      })
      .finally(refreshAlerts)
  }

  const counts = useMemo(
    () => ({
      all: alerts.length,
      critical: alerts.filter((a) => a.severity === 'critical').length,
      warning: alerts.filter((a) => a.severity === 'warning').length,
      info: alerts.filter((a) => a.severity === 'info').length,
    }),
    [alerts]
  )

  const filtered = useMemo(() => {
    if (activeTab === 'all') return alerts
    return alerts.filter((a) => a.severity === activeTab)
  }, [alerts, activeTab])

  const tabs: { key: TabKey; label: string }[] = [
    { key: 'all', label: 'All' },
    { key: 'critical', label: 'Critical' },
    { key: 'warning', label: 'Warning' },
    { key: 'info', label: 'Info' },
  ]

  if (isLoading && alerts.length === 0) {
    return <LoadingSkeleton variant="page" />
  }

  return (
    <div className="page-layout">
      <PageHeader
        eyebrow="Clinical safety"
        title="Alerts"
        subtitle="Review and action clinical alerts triggered by AI agents and rule engines."
      />

      <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
        <StatCard
          label="Critical"
          value={counts.critical}
          icon={AlertTriangle}
          variant={counts.critical > 0 ? 'danger' : 'default'}
        />
        <StatCard
          label="Warning"
          value={counts.warning}
          icon={AlertTriangle}
        />
        <StatCard
          label="Info"
          value={counts.info}
          icon={Info}
        />
        <StatCard
          label="Total"
          value={counts.all}
          icon={Bell}
          variant="primary"
        />
      </div>

      <div className="app-tabs">
        {tabs.map((tab) => {
          const isActive = activeTab === tab.key
          return (
            <button
              key={tab.key}
              type="button"
              onClick={() => setActiveTab(tab.key)}
              className={cn('app-tab', isActive && 'app-tab-active')}
            >
              {tab.label}
              <span className="app-tab-count">{counts[tab.key]}</span>
            </button>
          )
        })}
      </div>

      {filtered.length === 0 ? (
        <EmptyState
          icon={AlertTriangle}
          title="No alerts"
          description={`No ${activeTab === 'all' ? '' : activeTab + ' '}alerts to display.`}
        />
      ) : (
        <div className="space-y-4">
          {filtered.map((alert) => (
            <AlertCard
              key={alert.id}
              alert={alert}
              onReview={handleReview}
              onEscalate={handleEscalate}
              onDismiss={handleDismiss}
            />
          ))}
        </div>
      )}

      <EscalateDialog
        open={escalateAlertId !== null}
        onClose={() => setEscalateAlertId(null)}
        onConfirm={handleEscalateConfirm}
      />
    </div>
  )
}
