'use client'

import {
  Activity,
  AlertTriangle,
  BarChart3,
  Clock,
  Target,
  TrendingUp,
} from 'lucide-react'
import { PageHeader } from '@/components/layout/PageHeader'
import { MonoValue } from '@/components/ui/MonoValue'
import { LoadingSkeleton } from '@/components/ui/LoadingSkeleton'
import { EmptyState } from '@/components/ui/EmptyState'
import { StatCard } from '@/components/ui/StatCard'
import { Panel, PanelHeader, PanelBody } from '@/components/ui/Panel'
import { DiagnosticAccuracyChart } from '@/components/charts/diagnostic-accuracy-chart'
import { ConfidenceCalibrationChart } from '@/components/charts/confidence-calibration-chart'
import { AgentDisagreementChart } from '@/components/charts/agent-disagreement-chart'
import { CaseVolumeHeatmap } from '@/components/charts/case-volume-heatmap'
import {
  useAnalyticsSummary,
  useDiagnosticAccuracy,
  useCalibrationData,
  useAgentDisagreement,
  useCaseVolume,
  useConditionPrevalence,
} from '@/hooks/useAnalytics'
import { formatConfidence } from '@/lib/utils'

export default function AnalyticsPage() {
  const { data: summary, isLoading: summaryLoading, isError: summaryError, refetch: refetchSummary } = useAnalyticsSummary()
  const { data: accuracy, isLoading: accuracyLoading } = useDiagnosticAccuracy()
  const { data: calibration, isLoading: calibrationLoading } = useCalibrationData()
  const { data: disagreement, isLoading: disagreementLoading } = useAgentDisagreement()
  const { data: volume, isLoading: volumeLoading } = useCaseVolume()
  const { data: conditions, isLoading: conditionsLoading } = useConditionPrevalence()

  const isLoading =
    summaryLoading ||
    accuracyLoading ||
    calibrationLoading ||
    disagreementLoading ||
    volumeLoading ||
    conditionsLoading

  if (isLoading) {
    return <LoadingSkeleton variant="page" />
  }

  if (summaryError) {
    return (
      <EmptyState
        title="Analytics unavailable"
        description="Could not load analytics. The backend may be unreachable — check your connection and try again."
        action={{ label: 'Retry', onClick: () => void refetchSummary() }}
      />
    )
  }

  const pipelineSeconds = summary
    ? (summary.pipelineAvgDurationMs / 1000).toFixed(1)
    : '—'

  const criticalToday = summary?.criticalAlertsToday ?? 0

  return (
    <div className="page-layout">
      <PageHeader
        eyebrow="Performance"
        title="Analytics"
        subtitle="AI diagnostic performance metrics — last 30 days across all departments."
      />

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
        <StatCard
          label="Total Cases This Month"
          value={summary?.totalCasesThisMonth.toLocaleString('en-IN') ?? '—'}
          hint="Across all departments"
          icon={BarChart3}
          variant="primary"
        />
        <StatCard
          label="Top-1 Accuracy"
          value={formatConfidence(summary?.top1AccuracyThisMonth ?? 0)}
          trend={{ value: '↑ vs prior month', positive: true }}
          icon={Target}
          variant="success"
        />
        <StatCard
          label="Avg Confidence Score"
          value={formatConfidence(summary?.avgConfidenceScore ?? 0)}
          hint="Multi-agent consensus"
          icon={TrendingUp}
        />
        <StatCard
          label="Doctor Override Rate"
          value={formatConfidence(summary?.doctorOverrideRate ?? 0)}
          hint="When clinicians modify AI output"
          icon={Activity}
        />
        <StatCard
          label="Critical Alerts Today"
          value={String(criticalToday)}
          hint="Requiring immediate review"
          icon={AlertTriangle}
          variant={criticalToday > 0 ? 'danger' : 'default'}
        />
        <StatCard
          label="Avg Pipeline Time"
          value={`${pipelineSeconds}s`}
          hint="End-to-end inference"
          icon={Clock}
        />
      </div>

      <Panel>
        <PanelHeader title="Diagnostic Accuracy Over Time" />
        <PanelBody>
          {accuracy && accuracy.length > 0 ? (
            <DiagnosticAccuracyChart data={accuracy} />
          ) : (
            <p className="text-sm text-tertiary">No accuracy data available.</p>
          )}
        </PanelBody>
      </Panel>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <Panel>
          <PanelHeader title="Agent Disagreement by Department" />
          <PanelBody>
            {disagreement && disagreement.length > 0 ? (
              <AgentDisagreementChart data={disagreement} />
            ) : (
              <p className="text-sm text-tertiary">No disagreement data available.</p>
            )}
          </PanelBody>
        </Panel>
        <Panel>
          <PanelHeader title="Confidence Calibration" />
          <PanelBody>
            {calibration && calibration.length > 0 ? (
              <ConfidenceCalibrationChart data={calibration} />
            ) : (
              <p className="text-sm text-tertiary">No calibration data available.</p>
            )}
          </PanelBody>
        </Panel>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <Panel>
          <PanelHeader title="Case Volume Heatmap" />
          <PanelBody>
            {volume && volume.length > 0 ? (
              <CaseVolumeHeatmap data={volume} />
            ) : (
              <p className="text-sm text-tertiary">No volume data available.</p>
            )}
          </PanelBody>
        </Panel>
        <Panel>
          <PanelHeader
            title="Top Conditions This Month"
            description="Most frequently diagnosed conditions"
          />
          <PanelBody>
            {conditions && conditions.length > 0 ? (
              <div className="space-y-4">
                {conditions.slice(0, 10).map((c, i) => (
                  <div key={c.condition} className="flex items-center gap-4">
                    <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-md bg-surface-secondary text-[11px] font-semibold text-tertiary">
                      {i + 1}
                    </span>
                    <div className="min-w-0 flex-1">
                      <div className="mb-1.5 flex items-center justify-between gap-2">
                        <p className="truncate text-sm font-medium text-foreground">
                          {c.condition}
                        </p>
                        <MonoValue size="sm" className="shrink-0 text-secondary">
                          {c.count}
                        </MonoValue>
                      </div>
                      <div className="h-2 overflow-hidden rounded-full bg-surface-secondary">
                        <div
                          className="h-full min-w-[4px] rounded-full bg-foreground transition-all duration-slow"
                          style={{ width: `${c.percentage}%` }}
                        />
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-sm text-tertiary">No prevalence data available.</p>
            )}
          </PanelBody>
        </Panel>
      </div>
    </div>
  )
}
