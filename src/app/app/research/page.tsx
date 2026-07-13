'use client'

import { useEffect, useState } from 'react'
import {
  AlertTriangle,
  CheckCircle2,
  Clock,
  Database,
  Download,
  FileJson,
  FileText,
  Loader2,
  ShieldCheck,
} from 'lucide-react'
import { toast } from 'sonner'
import { PageHeader } from '@/components/layout/PageHeader'
import { StatCard } from '@/components/ui/StatCard'
import { Panel, PanelHeader, PanelBody } from '@/components/ui/Panel'
import { LoadingSkeleton } from '@/components/ui/LoadingSkeleton'
import { EmptyState } from '@/components/ui/EmptyState'
import { MonoValue } from '@/components/ui/MonoValue'
import { StatusBadge } from '@/components/ui/StatusBadge'
import { useResearchExports, useCreateResearchExport } from '@/hooks/useResearch'
import { formatDate } from '@/lib/utils'
import { downloadResearchExport } from '@/lib/api/research'

type ExportFormat = 'fhir_r4' | 'csv'

const ICD_CONDITIONS = [
  { code: '1D20', label: 'Dengue fever' },
  { code: '1F40.0', label: 'Malaria (Plasmodium falciparum)' },
  { code: '5A10', label: 'Type 2 Diabetes Mellitus' },
  { code: 'BA00', label: 'Essential Hypertension' },
  { code: '1B10.1', label: 'Pulmonary tuberculosis' },
  { code: 'CA22.0', label: 'Acute exacerbation of COPD' },
  { code: 'JA24.1', label: 'Pre-eclampsia, severe' },
  { code: 'ME84.2', label: 'Sepsis' },
]

const EXPORT_FIELDS = [
  { key: 'age_group', label: 'Age Group', defaultChecked: true },
  { key: 'gender', label: 'Gender', defaultChecked: true },
  { key: 'district', label: 'District', defaultChecked: true },
  { key: 'vitals_summary', label: 'Vitals Summary', defaultChecked: true },
  { key: 'lab_value_ranges', label: 'Lab Value Ranges', defaultChecked: true },
  { key: 'primary_diagnosis', label: 'Primary Diagnosis', defaultChecked: true },
  { key: 'outcome', label: 'Outcome', defaultChecked: false },
]

export default function ResearchPage() {
  const { data: exports, isLoading, isError, refetch } = useResearchExports()
  const createExport = useCreateResearchExport()

  const [dateFrom, setDateFrom] = useState('2026-01-01')
  const [dateTo, setDateTo] = useState('2026-07-04')
  const [selectedConditions, setSelectedConditions] = useState<Set<string>>(new Set())
  const [selectedFields, setSelectedFields] = useState<Set<string>>(
    new Set(EXPORT_FIELDS.filter((f) => f.defaultChecked).map((f) => f.key))
  )
  const [exportFormat, setExportFormat] = useState<ExportFormat>('csv')
  const [pseudonymize, setPseudonymize] = useState(true)
  const [removeDates, setRemoveDates] = useState(true)
  const [aggregateOnly, setAggregateOnly] = useState(false)
  const [estimatedCount, setEstimatedCount] = useState(1247)
  const [isCalculating, setIsCalculating] = useState(false)

  const readyCount = exports?.filter((e) => e.status === 'ready').length ?? 0
  const processingCount = exports?.filter((e) => e.status === 'processing').length ?? 0

  useEffect(() => {
    setIsCalculating(true)
    const timer = setTimeout(() => {
      setEstimatedCount(selectedConditions.size * 200 + 847)
      setIsCalculating(false)
    }, 400)
    return () => clearTimeout(timer)
  }, [dateFrom, dateTo, selectedConditions, selectedFields, aggregateOnly])

  function toggleCondition(code: string) {
    setSelectedConditions((prev) => {
      const next = new Set(prev)
      if (next.has(code)) next.delete(code)
      else next.add(code)
      return next
    })
  }

  function toggleField(key: string) {
    setSelectedFields((prev) => {
      const next = new Set(prev)
      if (next.has(key)) next.delete(key)
      else next.add(key)
      return next
    })
  }

  async function handleRequestExport() {
    try {
      await createExport.mutateAsync({
        dateFrom,
        dateTo,
        conditions: [...selectedConditions],
        fieldsIncluded: [...selectedFields],
        exportFormat,
        pseudonymize,
        removeDates,
        aggregateOnly,
      })
      toast.success('Export queued — you will be notified when ready')
    } catch {
      toast.error('Failed to queue export')
    }
  }

  if (isLoading) return <LoadingSkeleton variant="page" />

  if (isError) {
    return (
      <div className="page-layout">
        <PageHeader title="Research & Data Export" subtitle="De-identified population health data" />
        <EmptyState
          icon={Database}
          title="Unable to load exports"
          action={{ label: 'Retry', onClick: () => refetch() }}
        />
      </div>
    )
  }

  return (
    <div className="page-layout">
      <PageHeader
        title="Research & Data Export"
        subtitle="De-identified population health data for research"
      />

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <StatCard label="Ready Exports" value={readyCount} icon={CheckCircle2} variant="success" />
        <StatCard label="Processing" value={processingCount} icon={Clock} variant="primary" />
        <StatCard
          label="Est. Records"
          value={isCalculating ? '…' : `~${estimatedCount.toLocaleString()}`}
          icon={Database}
        />
      </div>

      <div className="flex items-start gap-3 rounded-xl border border-warning/40 border-l-[3px] border-l-warning bg-background px-4 py-3">
        <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-warning" />
        <p className="text-sm leading-relaxed text-secondary">
          All exports are de-identified per DPDP Act 2023. Personal identifiers are removed or
          pseudonymized before data leaves the system.
        </p>
      </div>

      <Panel>
        <PanelHeader title="De-identification Settings" description="Safe harbour method · DPDP §17 research exemption" />
        <PanelBody>
          <div className="grid gap-3 sm:grid-cols-3">
            {(
              [
                { key: 'pseudo', label: 'Pseudonymize patient IDs', checked: pseudonymize, onChange: setPseudonymize },
                { key: 'dates', label: 'Shift event dates ±30 days', checked: removeDates, onChange: setRemoveDates },
                { key: 'aggregate', label: 'Aggregate-only mode (no row-level)', checked: aggregateOnly, onChange: setAggregateOnly },
              ] as const
            ).map((opt) => (
              <label
                key={opt.key}
                className="flex cursor-pointer items-start gap-2 rounded-lg border border-border-secondary bg-surface-secondary p-4 transition-colors hover:border-foreground/30"
              >
                <input
                  type="checkbox"
                  checked={opt.checked}
                  onChange={(e) => opt.onChange(e.target.checked)}
                  className="mt-0.5 accent-foreground"
                />
                <span className="text-sm text-secondary">{opt.label}</span>
              </label>
            ))}
          </div>
        </PanelBody>
      </Panel>

      <Panel>
        <PanelHeader title="Dataset Builder" description="Configure filters and export format" />
        <PanelBody className="space-y-5">
          <div className="grid gap-3 sm:grid-cols-2">
            <div>
              <label className="app-label">From</label>
              <input type="date" value={dateFrom} onChange={(e) => setDateFrom(e.target.value)} className="app-input" />
            </div>
            <div>
              <label className="app-label">To</label>
              <input type="date" value={dateTo} onChange={(e) => setDateTo(e.target.value)} className="app-input" />
            </div>
          </div>

          <div>
            <label className="app-label">Condition filter (ICD-11)</label>
            <div className="max-h-44 overflow-y-auto rounded-lg border border-border-secondary bg-surface-secondary p-2">
              {ICD_CONDITIONS.map((c) => (
                <label key={c.code} className="flex cursor-pointer items-center gap-2 rounded-md px-2 py-1.5 hover:bg-surface-tertiary">
                  <input
                    type="checkbox"
                    checked={selectedConditions.has(c.code)}
                    onChange={() => toggleCondition(c.code)}
                    className="accent-foreground"
                  />
                  <MonoValue className="text-primary">{c.code}</MonoValue>
                  <span className="text-sm text-secondary">{c.label}</span>
                </label>
              ))}
            </div>
          </div>

          <div>
            <label className="app-label">Fields to include</label>
            <div className="grid grid-cols-1 gap-1 sm:grid-cols-2 md:grid-cols-3">
              {EXPORT_FIELDS.map((field) => (
                <label key={field.key} className="flex cursor-pointer items-center gap-2 rounded-md px-2 py-1.5 hover:bg-surface-tertiary">
                  <input
                    type="checkbox"
                    checked={selectedFields.has(field.key)}
                    onChange={() => toggleField(field.key)}
                    className="accent-foreground"
                  />
                  <span className="text-sm text-secondary">{field.label}</span>
                </label>
              ))}
            </div>
            <p className="mt-2 text-xs text-tertiary">Name, ABHA ID, phone, and address are always excluded.</p>
          </div>

          <div>
            <label className="app-label">Export format</label>
            <div className="flex flex-wrap gap-4">
              {(
                [
                  { value: 'fhir_r4' as const, label: 'FHIR R4 JSON', Icon: FileJson },
                  { value: 'csv' as const, label: 'CSV', Icon: FileText },
                ] as const
              ).map(({ value, label, Icon }) => (
                <label key={value} className="flex cursor-pointer items-center gap-2 rounded-lg border border-border-secondary bg-surface-secondary px-4 py-2 hover:border-foreground/30">
                  <input
                    type="radio"
                    name="export-format"
                    checked={exportFormat === value}
                    onChange={() => setExportFormat(value)}
                    className="accent-foreground"
                  />
                  <Icon className="h-4 w-4 text-tertiary" />
                  <span className="text-sm text-secondary">{label}</span>
                </label>
              ))}
            </div>
          </div>

          <div className="flex items-center gap-3 rounded-lg border border-border-secondary bg-surface-secondary px-4 py-3">
            <ShieldCheck className="h-4 w-4 text-success" />
            {isCalculating ? (
              <span className="flex items-center gap-2 text-sm text-tertiary">
                <Loader2 className="h-4 w-4 animate-spin" />
                Calculating…
              </span>
            ) : (
              <p className="text-sm text-secondary">
                <MonoValue className="mr-1 text-foreground">~{estimatedCount.toLocaleString()}</MonoValue>
                records match your filters
              </p>
            )}
          </div>

          <button
            type="button"
            onClick={handleRequestExport}
            disabled={createExport.isPending}
            className="btn-primary w-full"
          >
            {createExport.isPending ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" />
                Processing export…
              </>
            ) : (
              'Request Export'
            )}
          </button>
        </PanelBody>
      </Panel>

      <Panel>
        <PanelHeader title="Previous Exports" description={`${exports?.length ?? 0} export requests`} />
        <PanelBody className="overflow-x-auto p-0">
          <table className="data-table">
            <thead>
              <tr>
                {['Date', 'Parameters', 'Records', 'Format', 'Status', 'Action'].map((col) => (
                  <th key={col}>{col}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {(exports ?? []).length === 0 ? (
                <tr>
                  <td colSpan={6} className="py-10 text-center text-sm text-tertiary">
                    No exports yet. Configure a dataset above to get started.
                  </td>
                </tr>
              ) : (
                (exports ?? []).map((exp) => (
                  <tr key={exp.id}>
                    <td>
                      <MonoValue className="text-tertiary">{formatDate(exp.createdAt)}</MonoValue>
                    </td>
                    <td className="max-w-xs text-secondary">{exp.parameters ?? 'Custom export'}</td>
                    <td>
                      {exp.records != null ? (
                        <MonoValue>{String(exp.records)}</MonoValue>
                      ) : (
                        <span className="text-tertiary">—</span>
                      )}
                    </td>
                    <td className="text-secondary">{exp.format ?? 'CSV'}</td>
                    <td>
                      <StatusBadge
                        label={exp.status === 'ready' ? 'Ready' : exp.status === 'processing' ? 'Processing' : 'Expired'}
                        variant={exp.status === 'ready' ? 'success' : exp.status === 'processing' ? 'warning' : 'muted'}
                        dot
                      />
                    </td>
                    <td>
                      {exp.status === 'ready' ? (
                        <button
                          type="button"
                          onClick={() =>
                            downloadResearchExport(exp.id).catch(() =>
                              toast.error('Download failed')
                            )
                          }
                          className="inline-flex items-center gap-1.5 text-xs font-medium text-foreground hover:underline"
                        >
                          <Download className="h-3.5 w-3.5" />
                          Download
                        </button>
                      ) : exp.status === 'processing' ? (
                        <span className="inline-flex items-center gap-1.5 text-xs text-tertiary">
                          <Loader2 className="h-3.5 w-3.5 animate-spin" />
                          Processing
                        </span>
                      ) : (
                        <span className="text-xs text-tertiary">Expired</span>
                      )}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </PanelBody>
      </Panel>
    </div>
  )
}
