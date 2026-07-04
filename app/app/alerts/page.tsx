'use client'

import React, { useState } from 'react'
import Link from 'next/link'
import {
  AlertTriangle,
  Info,
  CheckCircle,
  ArrowUpCircle,
  ExternalLink,
  Bot,
  Cpu,
  Activity,
} from 'lucide-react'
import { PageHeader } from '@/components/layout/page-header'
import { StatusBadge } from '@/components/ui/status-badge'
import { MonoValue } from '@/components/ui/mono-value'
import { cn } from '@/lib/utils/cn'

// ─── Types ────────────────────────────────────────────────────────────────────

type Severity = 'critical' | 'warning' | 'info'
type AlertStatus = 'active' | 'reviewed' | 'dismissed'
type TriggerType = 'agent' | 'system' | 'ml'

interface AlertTrigger {
  type: TriggerType
  name: string
  agentId?: string
}

interface Alert {
  id: string
  severity: Severity
  alertType: string
  patientName: string
  patientId: string
  caseId: string
  message: string
  triggeredBy: AlertTrigger
  timestamp: string
  initialStatus: AlertStatus
}

// ─── Agent Colors ─────────────────────────────────────────────────────────────

const agentColors: Record<string, string> = {
  nlp: '#8B5CF6',
  hypothesis: '#3B82F6',
  lab: '#06B6D4',
  drug: '#F59E0B',
  temporal: '#10B981',
  evidence: '#EC4899',
  imaging: '#F97316',
  epidemiological: '#6366F1',
}

// ─── Hardcoded Alerts ─────────────────────────────────────────────────────────

const ALERTS: Alert[] = [
  // Critical
  {
    id: 'ALT-001',
    severity: 'critical',
    alertType: 'Sepsis Flag',
    patientName: 'Arjun Mehta',
    patientId: 'PT-001',
    caseId: 'CASE-2025-00008',
    message:
      'Sequential Organ Failure Assessment (SOFA) score has crossed threshold of 2. Patient shows signs of possible sepsis: HR 124, RR 28, Temp 39.8°C, BP 88/56. Immediate evaluation required.',
    triggeredBy: { type: 'ml', name: 'Sepsis Prediction Model' },
    timestamp: '2 min ago',
    initialStatus: 'active',
  },
  {
    id: 'ALT-002',
    severity: 'critical',
    alertType: 'Critical Vitals',
    patientName: 'Kavitha Subramanian',
    patientId: 'PT-005',
    caseId: 'CASE-2025-00015',
    message:
      'SpO₂ dropped to 88% over last 30 minutes. Respiratory rate 32/min. Possible respiratory compromise. Oxygen supplementation and urgent respiratory assessment required.',
    triggeredBy: { type: 'agent', name: 'Lab Agent', agentId: 'lab' },
    timestamp: '8 min ago',
    initialStatus: 'active',
  },
  {
    id: 'ALT-003',
    severity: 'critical',
    alertType: 'Cardiac Alert',
    patientName: 'Balbir Singh',
    patientId: 'PT-010',
    caseId: 'CASE-2025-00021',
    message:
      'ECG shows new ST-segment depression in leads V4-V6. Troponin I: 0.8 ng/mL (elevated). Rule out NSTEMI. Cardiology consult urgently needed.',
    triggeredBy: { type: 'ml', name: 'Cardiac Risk Model' },
    timestamp: '15 min ago',
    initialStatus: 'active',
  },
  {
    id: 'ALT-004',
    severity: 'critical',
    alertType: 'Drug Toxicity',
    patientName: 'Mohan Lal Sharma',
    patientId: 'PT-006',
    caseId: 'CASE-2024-01190',
    message:
      'Digoxin level reported at 3.2 ng/mL (toxic range >2.0). Patient on Digoxin 0.25mg. Risk of digoxin toxicity. Withhold dose and repeat level. Cardiac monitoring advised.',
    triggeredBy: { type: 'agent', name: 'Drug Agent', agentId: 'drug' },
    timestamp: '22 min ago',
    initialStatus: 'active',
  },
  {
    id: 'ALT-005',
    severity: 'critical',
    alertType: 'Critical Lab',
    patientName: 'Sunita Devi',
    patientId: 'PT-003',
    caseId: 'CASE-2025-00018',
    message:
      'Serum potassium 6.8 mEq/L — severe hyperkalaemia. Risk of fatal arrhythmia. Patient on ACE inhibitor + spironolactone. Immediate ECG and nephrology review.',
    triggeredBy: { type: 'agent', name: 'Lab Agent', agentId: 'lab' },
    timestamp: '41 min ago',
    initialStatus: 'reviewed',
  },

  // Warning
  {
    id: 'ALT-006',
    severity: 'warning',
    alertType: 'Lab Abnormality',
    patientName: 'Prasad Raghunathan',
    patientId: 'PT-011',
    caseId: 'CASE-2024-00847',
    message:
      'Platelet count declined from 65k to 48k in 6 hours. Trending thrombocytopenia — close monitoring required. Risk of haemorrhagic complications if trend continues.',
    triggeredBy: { type: 'agent', name: 'Lab Agent', agentId: 'lab' },
    timestamp: '1 hr ago',
    initialStatus: 'active',
  },
  {
    id: 'ALT-007',
    severity: 'warning',
    alertType: 'Missed Medication',
    patientName: 'Meena Krishnamurthy',
    patientId: 'PT-001',
    caseId: 'CASE-2025-00012',
    message:
      'Patient has not received Amlodipine 5mg at 8:00 AM as scheduled. Missed dose in hypertensive patient. Please verify administration or re-schedule.',
    triggeredBy: { type: 'system', name: 'Medication Scheduler' },
    timestamp: '2 hr ago',
    initialStatus: 'active',
  },
  {
    id: 'ALT-008',
    severity: 'warning',
    alertType: 'Deterioration Risk',
    patientName: 'Dinesh Kumar Patel',
    patientId: 'PT-008',
    caseId: 'CASE-2025-00009',
    message:
      '24-hour deterioration risk score increased from 18% to 42% based on latest vitals and lab trends. Recommend intensified monitoring and senior review.',
    triggeredBy: { type: 'ml', name: 'Deterioration Predictor' },
    timestamp: '3 hr ago',
    initialStatus: 'active',
  },
  {
    id: 'ALT-009',
    severity: 'warning',
    alertType: 'Pending Results',
    patientName: 'Ramesh Yadav',
    patientId: 'PT-004',
    caseId: 'CASE-2025-00006',
    message:
      'Blood culture ordered 48 hours ago — results still pending. Laboratory notified. Follow up required to confirm organism and sensitivity pattern.',
    triggeredBy: { type: 'system', name: 'System Monitor' },
    timestamp: '4 hr ago',
    initialStatus: 'reviewed',
  },
  {
    id: 'ALT-010',
    severity: 'warning',
    alertType: 'Drug Interaction',
    patientName: 'Fatima Begum',
    patientId: 'PT-009',
    caseId: 'CASE-2025-00017',
    message:
      'Potential interaction between Warfarin and newly prescribed Fluconazole detected. Fluconazole inhibits CYP2C9 — may increase INR significantly. Monitor INR closely or consider alternative antifungal.',
    triggeredBy: { type: 'agent', name: 'Drug Agent', agentId: 'drug' },
    timestamp: '5 hr ago',
    initialStatus: 'active',
  },
  {
    id: 'ALT-011',
    severity: 'warning',
    alertType: 'Vital Trend',
    patientName: 'Priya Bhat',
    patientId: 'PT-007',
    caseId: 'CASE-2025-00004',
    message:
      'Resting heart rate trending upward: 72 → 88 → 98 → 104 bpm over 8 hours. Patient on salbutamol. Tachycardia may be drug-induced. Review bronchodilator dose.',
    triggeredBy: { type: 'agent', name: 'Temporal Agent', agentId: 'temporal' },
    timestamp: '6 hr ago',
    initialStatus: 'active',
  },
  {
    id: 'ALT-012',
    severity: 'warning',
    alertType: 'Consent Pending',
    patientName: 'Arjun Mehta',
    patientId: 'PT-002',
    caseId: 'CASE-2025-00008',
    message:
      'Informed consent for central venous catheter insertion is pending. Procedure scheduled in 2 hours. Please obtain and document consent before proceeding.',
    triggeredBy: { type: 'system', name: 'Procedure Scheduler' },
    timestamp: '7 hr ago',
    initialStatus: 'active',
  },

  // Info
  {
    id: 'ALT-013',
    severity: 'info',
    alertType: 'Pipeline Complete',
    patientName: 'Prasad Raghunathan',
    patientId: 'PT-011',
    caseId: 'CASE-2024-00847',
    message:
      'AI diagnostic pipeline analysis complete. 4 differential diagnoses generated with inter-agent consensus at 71%. Top diagnosis: Plasmodium falciparum Malaria at 78% confidence. Review recommended.',
    triggeredBy: {
      type: 'agent',
      name: 'Hypothesis Agent',
      agentId: 'hypothesis',
    },
    timestamp: '2 min ago',
    initialStatus: 'active',
  },
  {
    id: 'ALT-014',
    severity: 'info',
    alertType: 'Appointment Reminder',
    patientName: 'Meena Krishnamurthy',
    patientId: 'PT-001',
    caseId: 'CASE-2025-00012',
    message:
      'Scheduled follow-up appointment in 2 days (Jan 12, 2025) for hypertension review. Patient confirmation status: Confirmed via SMS. Assign consulting physician.',
    triggeredBy: { type: 'system', name: 'Appointment System' },
    timestamp: '1 hr ago',
    initialStatus: 'reviewed',
  },
  {
    id: 'ALT-015',
    severity: 'info',
    alertType: 'Discharge Eligible',
    patientName: 'Kavitha Subramanian',
    patientId: 'PT-005',
    caseId: 'CASE-2025-00003',
    message:
      'Patient meets criteria for planned discharge: vitals stable ×48h, oral medications tolerated, follow-up arranged. Discharge summary pending completion by treating physician.',
    triggeredBy: { type: 'ml', name: 'Discharge Predictor' },
    timestamp: '3 hr ago',
    initialStatus: 'active',
  },
  {
    id: 'ALT-016',
    severity: 'info',
    alertType: 'Guideline Deviation',
    patientName: 'Balbir Singh',
    patientId: 'PT-010',
    caseId: 'CASE-2025-00021',
    message:
      'Current management deviates from ACC/AHA 2023 heart failure guidelines. High-dose loop diuretic without aldosterone antagonist. Review medication regimen for guideline concordance.',
    triggeredBy: { type: 'agent', name: 'Evidence Agent', agentId: 'evidence' },
    timestamp: '4 hr ago',
    initialStatus: 'dismissed',
  },
  {
    id: 'ALT-017',
    severity: 'info',
    alertType: 'Lab Result',
    patientName: 'Sunita Devi',
    patientId: 'PT-003',
    caseId: 'CASE-2025-00018',
    message:
      'HbA1c result available: 9.4% (high). Previous value: 8.8% (3 months ago). T2DM management requires intensification. Consider adding second oral agent or insulin.',
    triggeredBy: { type: 'agent', name: 'Lab Agent', agentId: 'lab' },
    timestamp: '5 hr ago',
    initialStatus: 'reviewed',
  },
  {
    id: 'ALT-018',
    severity: 'info',
    alertType: 'Epidemiological Flag',
    patientName: 'Prasad Raghunathan',
    patientId: 'PT-011',
    caseId: 'CASE-2024-00847',
    message:
      'Case flagged for NVBDCP reporting: suspected P. falciparum malaria in traveler from Barmer/Jaisalmer. District health officer notification may be required upon confirmation.',
    triggeredBy: {
      type: 'agent',
      name: 'Epidemiological Agent',
      agentId: 'epidemiological',
    },
    timestamp: '6 hr ago',
    initialStatus: 'active',
  },
]

// ─── Derived counts ───────────────────────────────────────────────────────────

const criticalAlerts = ALERTS.filter((a) => a.severity === 'critical')
const warningAlerts = ALERTS.filter((a) => a.severity === 'warning')
const infoAlerts = ALERTS.filter((a) => a.severity === 'info')

// ─── Helpers ──────────────────────────────────────────────────────────────────

function getSeverityBorderClass(severity: Severity): string {
  if (severity === 'critical') return 'border-l-red-500'
  if (severity === 'warning') return 'border-l-amber-500'
  return 'border-l-blue-500'
}

function getAlertTypeBadgeClass(severity: Severity): string {
  if (severity === 'critical')
    return 'bg-red-500/10 text-red-400 border border-red-500/20'
  if (severity === 'warning')
    return 'bg-amber-500/10 text-amber-400 border border-amber-500/20'
  return 'bg-blue-500/10 text-blue-400 border border-blue-500/20'
}

function getTriggerIcon(type: TriggerType): React.ReactNode {
  if (type === 'agent') return <Bot size={11} />
  if (type === 'ml') return <Cpu size={11} />
  return <Activity size={11} />
}

// ─── Sub-components ───────────────────────────────────────────────────────────

interface StatCardProps {
  label: string
  count: number
  colorClass: string
  icon: React.ReactNode
}

function StatCard({ label, count, colorClass, icon }: StatCardProps) {
  return (
    <div className="flex-1 bg-[var(--color-bg-elevated)] border border-[var(--color-border)] rounded-lg p-4 flex items-center gap-4">
      <div className={cn('p-2 rounded-md', colorClass)}>{icon}</div>
      <div>
        <MonoValue size="2xl">{count}</MonoValue>
        <p className="text-xs text-[var(--color-text-muted)] mt-0.5">{label}</p>
      </div>
    </div>
  )
}

interface TriggerBadgeProps {
  trigger: AlertTrigger
}

function TriggerBadge({ trigger }: TriggerBadgeProps) {
  if (trigger.type === 'agent' && trigger.agentId) {
    const color = agentColors[trigger.agentId] ?? '#94A3B8'
    return (
      <span
        style={{
          backgroundColor: `${color}20`,
          color: color,
          borderColor: `${color}40`,
        }}
        className="inline-flex items-center gap-1 px-2 py-0.5 rounded text-xs border font-medium"
      >
        <Bot size={11} />
        {trigger.name}
      </span>
    )
  }

  const isML = trigger.type === 'ml'
  return (
    <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded text-xs border font-medium bg-[var(--color-bg-elevated)] text-[var(--color-text-secondary)] border-[var(--color-border)]">
      {getTriggerIcon(trigger.type)}
      {trigger.name}
      {isML && (
        <span className="text-[10px] text-[var(--color-text-muted)]">(ML)</span>
      )}
    </span>
  )
}

interface AlertCardProps {
  alert: Alert
  status: AlertStatus
  onMarkReviewed: (id: string) => void
  onEscalate: (id: string) => void
}

function AlertCard({
  alert,
  status,
  onMarkReviewed,
  onEscalate,
}: AlertCardProps) {
  const isReviewed = status === 'reviewed'
  const isDismissed = status === 'dismissed'

  const statusVariant = isReviewed
    ? 'success'
    : isDismissed
      ? 'muted'
      : 'danger'

  const statusLabel = isReviewed
    ? 'Reviewed'
    : isDismissed
      ? 'Dismissed'
      : 'Active'

  return (
    <div
      className={cn(
        'bg-[var(--color-bg-surface)] border border-[var(--color-border)] rounded-lg p-4 border-l-4',
        getSeverityBorderClass(alert.severity),
        isDismissed ? 'opacity-60' : '',
      )}
    >
      {/* Top Row */}
      <div className="flex items-start justify-between gap-3 flex-wrap">
        <div className="flex items-center gap-2 flex-wrap min-w-0">
          {/* Alert type badge */}
          <span
            className={cn(
              'inline-flex items-center px-2 py-0.5 rounded text-xs font-medium',
              getAlertTypeBadgeClass(alert.severity),
            )}
          >
            {alert.alertType}
          </span>

          {/* Patient link */}
          <Link
            href={`/app/cases/${alert.caseId}`}
            className="text-sm font-medium text-blue-400 hover:text-blue-300 transition-colors"
          >
            {alert.patientName}
          </Link>
          <MonoValue size="xs" className="text-[var(--color-text-muted)]">
            {alert.patientId}
          </MonoValue>
        </div>

        {/* Timestamp */}
        <MonoValue size="xs" className="text-[var(--color-text-muted)] shrink-0">
          {alert.timestamp}
        </MonoValue>
      </div>

      {/* Message */}
      <p className="text-sm text-[var(--color-text-secondary)] mt-2 leading-relaxed">
        {alert.message}
      </p>

      {/* Triggered by */}
      <div className="flex items-center gap-2 mt-2 flex-wrap">
        <span className="text-xs text-[var(--color-text-muted)]">
          Triggered by:
        </span>
        <TriggerBadge trigger={alert.triggeredBy} />
      </div>

      {/* Bottom Row */}
      <div className="flex items-center gap-3 mt-3 flex-wrap">
        {/* Status badge */}
        <StatusBadge
          label={statusLabel}
          variant={statusVariant}
          size="sm"
          dot
        />

        <div className="flex items-center gap-2 ml-auto flex-wrap">
          {/* Mark Reviewed */}
          {isReviewed ? (
            <span className="inline-flex items-center gap-1 px-3 py-1 rounded-md text-xs font-medium bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 cursor-default">
              <CheckCircle size={11} />
              Reviewed
            </span>
          ) : (
            <button
              type="button"
              onClick={() => onMarkReviewed(alert.id)}
              disabled={isDismissed}
              className="inline-flex items-center gap-1 px-3 py-1 rounded-md text-xs font-medium border border-[var(--color-border)] text-[var(--color-text-secondary)] hover:text-[var(--color-text-primary)] hover:border-[var(--color-text-muted)] transition-colors disabled:opacity-40 disabled:cursor-not-allowed"
            >
              <CheckCircle size={11} />
              Mark Reviewed
            </button>
          )}

          {/* Escalate / Dismissed */}
          {isDismissed ? (
            <span className="inline-flex items-center gap-1 px-3 py-1 rounded-md text-xs font-medium bg-[var(--color-bg-elevated)] text-[var(--color-text-muted)] border border-[var(--color-border)] cursor-default">
              Dismissed
            </span>
          ) : (
            <button
              type="button"
              onClick={() => onEscalate(alert.id)}
              className="inline-flex items-center gap-1 px-3 py-1 rounded-md text-xs font-medium border border-red-500/30 text-red-400 hover:bg-red-500/10 transition-colors"
            >
              <ArrowUpCircle size={11} />
              Escalate
            </button>
          )}

          {/* View Case */}
          <Link
            href={`/app/cases/${alert.caseId}`}
            className="inline-flex items-center gap-1 px-3 py-1 rounded-md text-xs font-medium border border-blue-500/30 text-blue-400 hover:bg-blue-500/10 transition-colors"
          >
            <ExternalLink size={11} />
            View Case
          </Link>
        </div>
      </div>
    </div>
  )
}

// ─── Page ─────────────────────────────────────────────────────────────────────

type ActiveTab = 'critical' | 'warning' | 'info'

export default function AlertsPage() {
  const [activeTab, setActiveTab] = useState<ActiveTab>('critical')

  // Track per-alert status overrides (id -> status)
  const [statusOverrides, setStatusOverrides] = useState<
    Record<string, AlertStatus>
  >(() => {
    const initial: Record<string, AlertStatus> = {}
    ALERTS.forEach((a) => {
      initial[a.id] = a.initialStatus
    })
    return initial
  })

  function handleMarkReviewed(id: string) {
    setStatusOverrides((prev) => ({ ...prev, [id]: 'reviewed' }))
  }

  function handleEscalate(id: string) {
    setStatusOverrides((prev) => ({ ...prev, [id]: 'dismissed' }))
  }

  const tabAlerts: Record<ActiveTab, Alert[]> = {
    critical: criticalAlerts,
    warning: warningAlerts,
    info: infoAlerts,
  }

  const displayedAlerts = tabAlerts[activeTab]

  // Tab config
  const tabs: {
    key: ActiveTab
    label: string
    count: number
    activeTextClass: string
    activeBorderClass: string
  }[] = [
    {
      key: 'critical',
      label: 'Critical',
      count: criticalAlerts.length,
      activeTextClass: 'text-red-400',
      activeBorderClass: 'border-b-red-500',
    },
    {
      key: 'warning',
      label: 'Warning',
      count: warningAlerts.length,
      activeTextClass: 'text-amber-400',
      activeBorderClass: 'border-b-amber-500',
    },
    {
      key: 'info',
      label: 'Info',
      count: infoAlerts.length,
      activeTextClass: 'text-blue-400',
      activeBorderClass: 'border-b-blue-500',
    },
  ]

  return (
    <div className="min-h-screen p-6 bg-[var(--color-bg-base)]">
      <PageHeader
        title="Alerts"
        subtitle="Clinical alerts requiring attention"
      />

      {/* Stat Cards */}
      <div className="flex gap-4 mt-6 flex-wrap">
        <StatCard
          label="Critical Alerts"
          count={criticalAlerts.length}
          colorClass="bg-red-500/10 text-red-400"
          icon={<AlertTriangle size={18} />}
        />
        <StatCard
          label="Warning Alerts"
          count={warningAlerts.length}
          colorClass="bg-amber-500/10 text-amber-400"
          icon={<AlertTriangle size={18} />}
        />
        <StatCard
          label="Info Alerts"
          count={infoAlerts.length}
          colorClass="bg-blue-500/10 text-blue-400"
          icon={<Info size={18} />}
        />
      </div>

      {/* Tab Filter Bar */}
      <div className="flex gap-0 mt-6 border-b border-[var(--color-border)]">
        {tabs.map((tab) => {
          const isActive = activeTab === tab.key
          return (
            <button
              key={tab.key}
              type="button"
              onClick={() => setActiveTab(tab.key)}
              className={cn(
                'inline-flex items-center gap-2 px-4 py-2.5 text-sm font-medium border-b-2 transition-colors -mb-px',
                isActive
                  ? cn(tab.activeTextClass, tab.activeBorderClass)
                  : 'text-[var(--color-text-muted)] border-b-transparent hover:text-[var(--color-text-secondary)]',
              )}
            >
              {tab.label}
              <span
                className={cn(
                  'inline-flex items-center justify-center px-1.5 py-0.5 rounded text-xs font-medium min-w-[20px]',
                  isActive
                    ? tab.key === 'critical'
                      ? 'bg-red-500/15 text-red-400'
                      : tab.key === 'warning'
                        ? 'bg-amber-500/15 text-amber-400'
                        : 'bg-blue-500/15 text-blue-400'
                    : 'bg-[var(--color-bg-elevated)] text-[var(--color-text-muted)]',
                )}
              >
                {tab.count}
              </span>
            </button>
          )
        })}
      </div>

      {/* Alert Cards */}
      <div className="flex flex-col gap-3 mt-4">
        {displayedAlerts.length === 0 ? (
          <p className="text-sm text-[var(--color-text-muted)] py-8 text-center">
            No alerts in this category.
          </p>
        ) : (
          displayedAlerts.map((alert) => (
            <AlertCard
              key={alert.id}
              alert={alert}
              status={statusOverrides[alert.id] ?? alert.initialStatus}
              onMarkReviewed={handleMarkReviewed}
              onEscalate={handleEscalate}
            />
          ))
        )}
      </div>
    </div>
  )
}
