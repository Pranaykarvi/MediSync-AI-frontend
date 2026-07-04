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
import { PageHeader } from '@/components/layout/PageHeader'
import { MonoValue } from '@/components/ui/MonoValue'
import { StatusBadge } from '@/components/ui/StatusBadge'

type ExportFormat = 'fhir' | 'csv'

interface PreviousExport {
  id: string
  date: string
  parameters: string
  records: string | null
  format: string
  status: 'ready' | 'processing' | 'expired'
}

const ICD_CONDITIONS = [
  { code: 'J18.9', label: 'Pneumonia, unspecified' },
  { code: 'B50', label: 'Malaria (Plasmodium falciparum)' },
  { code: 'E11', label: 'Type 2 Diabetes Mellitus' },
  { code: 'I10', label: 'Essential Hypertension' },
  { code: 'A15', label: 'Respiratory Tuberculosis' },
  { code: 'K29', label: 'Gastritis' },
  { code: 'J45', label: 'Asthma' },
  { code: 'I21', label: 'Acute Myocardial Infarction' },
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

const PREVIOUS_EXPORTS: PreviousExport[] = [
  {
    id: 'exp-001',
    date: '2026-06-15',
    parameters: 'Malaria cases, Jan–Jun 2026, District=Pali',
    records: '892',
    format: 'CSV',
    status: 'ready',
  },
  {
    id: 'exp-002',
    date: '2026-05-30',
    parameters: 'Diabetes patients all districts, 2025',
    records: '3,241',
    format: 'FHIR R4',
    status: 'ready',
  },
  {
    id: 'exp-003',
    date: '2026-07-04T09:15:00Z',
    parameters: 'Pneumonia cases Q2 2026',
    records: null,
    format: 'CSV',
    status: 'processing',
  },
  {
    id: 'exp-004',
    date: '2026-04-10',
    parameters: 'Hypertension management cohort 2024',
    records: '1,847',
    format: 'CSV',
    status: 'expired',
  },
]

const cardClass = 'rounded-xl border border-border bg-bg-surface p-6'
const inputClass =
  'w-full rounded-md border border-border bg-bg-elevated px-3 py-2 text-sm text-text-primary focus:outline-none focus:border-border-focus'

export default function ResearchPage() {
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
  const [exportStatus, setExportStatus] = useState<'idle' | 'processing' | 'ready'>('idle')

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

  return (
    <div className="space-y-6">
      <PageHeader
        title="Research & Data Export"
        subtitle="De-identified population health data for research"
      />

      <div className="flex items-start gap-3 rounded-lg border border-warning/30 bg-warning/10 px-4 py-3">
        <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-warning" />
        <p className="text-sm leading-relaxed text-warning">
          All exports are de-identified per DPDP Act 2023. Personal identifiers are removed or
          pseudonymized before data leaves the system.
        </p>
      </div>

      {/* De-identification settings */}
      <section className={cardClass}>
        <div className="mb-4 flex items-center gap-2">
          <ShieldCheck className="h-4 w-4 text-primary" />
          <h2 className="text-base font-semibold text-text-primary">De-identification Settings</h2>
        </div>
        <div className="grid gap-3 sm:grid-cols-3">
          {(
            [
              {
                key: 'pseudo',
                label: 'Pseudonymize patient IDs',
                checked: pseudonymize,
                onChange: setPseudonymize,
              },
              {
                key: 'dates',
                label: 'Shift event dates ±30 days',
                checked: removeDates,
                onChange: setRemoveDates,
              },
              {
                key: 'aggregate',
                label: 'Aggregate-only mode (no row-level)',
                checked: aggregateOnly,
                onChange: setAggregateOnly,
              },
            ] as const
          ).map((opt) => (
            <label
              key={opt.key}
              className="flex cursor-pointer items-start gap-2 rounded-lg border border-border bg-bg-elevated p-3 hover:border-border-focus transition-colors"
            >
              <input
                type="checkbox"
                checked={opt.checked}
                onChange={(e) => opt.onChange(e.target.checked)}
                className="mt-0.5 accent-primary"
              />
              <span className="text-sm text-text-secondary">{opt.label}</span>
            </label>
          ))}
        </div>
        <p className="mt-3 text-xs text-text-muted">
          Method: Safe Harbour (HIPAA-equivalent) · Consent basis: Research exemption, DPDP §17
        </p>
      </section>

      {/* Dataset builder */}
      <section className={`${cardClass} space-y-5`}>
        <div className="flex items-center gap-2">
          <Database className="h-4 w-4 text-primary" />
          <h2 className="text-base font-semibold text-text-primary">Dataset Builder</h2>
        </div>

        <div className="grid gap-3 sm:grid-cols-2">
          <div>
            <label className="mb-1 block text-xs font-medium uppercase tracking-wide text-text-secondary">
              From
            </label>
            <input
              type="date"
              value={dateFrom}
              onChange={(e) => setDateFrom(e.target.value)}
              className={inputClass}
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-medium uppercase tracking-wide text-text-secondary">
              To
            </label>
            <input
              type="date"
              value={dateTo}
              onChange={(e) => setDateTo(e.target.value)}
              className={inputClass}
            />
          </div>
        </div>

        <div>
          <label className="mb-2 block text-xs font-medium uppercase tracking-wide text-text-secondary">
            Condition filter
          </label>
          <div className="max-h-40 overflow-y-auto rounded-md border border-border bg-bg-elevated p-2">
            {ICD_CONDITIONS.map((c) => (
              <label
                key={c.code}
                className="flex cursor-pointer items-center gap-2 rounded px-2 py-1.5 hover:bg-bg-hover"
              >
                <input
                  type="checkbox"
                  checked={selectedConditions.has(c.code)}
                  onChange={() => toggleCondition(c.code)}
                  className="accent-primary"
                />
                <MonoValue className="text-primary">{c.code}</MonoValue>
                <span className="text-sm text-text-secondary">{c.label}</span>
              </label>
            ))}
          </div>
        </div>

        <div>
          <label className="mb-2 block text-xs font-medium uppercase tracking-wide text-text-secondary">
            Fields to include
          </label>
          <div className="grid grid-cols-1 gap-1 sm:grid-cols-2 md:grid-cols-3">
            {EXPORT_FIELDS.map((field) => (
              <label
                key={field.key}
                className="flex cursor-pointer items-center gap-2 rounded px-2 py-1.5 hover:bg-bg-hover"
              >
                <input
                  type="checkbox"
                  checked={selectedFields.has(field.key)}
                  onChange={() => toggleField(field.key)}
                  className="accent-primary"
                />
                <span className="text-sm text-text-secondary">{field.label}</span>
              </label>
            ))}
          </div>
          <p className="mt-2 text-xs text-text-muted">
            Name, ABHA ID, phone, and address are always excluded.
          </p>
        </div>

        <div>
          <label className="mb-2 block text-xs font-medium uppercase tracking-wide text-text-secondary">
            Export format
          </label>
          <div className="flex flex-wrap gap-4">
            {(
              [
                { value: 'fhir' as const, label: 'FHIR R4 JSON', Icon: FileJson },
                { value: 'csv' as const, label: 'CSV', Icon: FileText },
              ] as const
            ).map(({ value, label, Icon }) => (
              <label key={value} className="flex cursor-pointer items-center gap-2">
                <input
                  type="radio"
                  name="export-format"
                  checked={exportFormat === value}
                  onChange={() => setExportFormat(value)}
                  className="accent-primary"
                />
                <Icon className="h-3.5 w-3.5 text-text-muted" />
                <span className="text-sm text-text-secondary">{label}</span>
              </label>
            ))}
          </div>
        </div>

        <div className="flex items-center gap-3 rounded-md border border-border bg-bg-elevated px-4 py-3">
          <Database className="h-4 w-4 text-text-muted" />
          {isCalculating ? (
            <span className="flex items-center gap-2 text-sm text-text-muted">
              <Loader2 className="h-3.5 w-3.5 animate-spin" />
              Calculating…
            </span>
          ) : (
            <p className="text-sm text-text-secondary">
              <MonoValue className="mr-1 text-text-primary">
                ~{estimatedCount.toLocaleString()}
              </MonoValue>
              records match your filters
            </p>
          )}
        </div>

        {exportStatus === 'idle' ? (
          <button
            type="button"
            onClick={() => {
              setExportStatus('processing')
              setTimeout(() => setExportStatus('ready'), 2000)
            }}
            className="w-full rounded-md btn-primary transition-colors"
          >
            Request Export
          </button>
        ) : null}

        {exportStatus === 'processing' ? (
          <button
            type="button"
            disabled
            className="flex w-full btn-primary justify-center opacity-70"
          >
            <Loader2 className="h-4 w-4 animate-spin" />
            Processing export…
          </button>
        ) : null}

        {exportStatus === 'ready' ? (
          <div className="space-y-3 rounded-md border border-success/20 bg-success/10 p-4">
            <div className="flex items-center gap-2">
              <CheckCircle2 className="h-4 w-4 text-success" />
              <span className="text-sm font-medium text-success">Export ready</span>
            </div>
            <div className="flex flex-wrap gap-3">
              <button
                type="button"
                className="inline-flex items-center gap-2 rounded-md bg-success px-4 py-2 text-sm font-medium text-text-primary"
              >
                <Download className="h-3.5 w-3.5" />
                Download ({exportFormat === 'fhir' ? 'FHIR R4' : 'CSV'})
              </button>
              <button
                type="button"
                onClick={() => setExportStatus('idle')}
                className="rounded-md border border-border px-4 py-2 text-sm text-text-secondary hover:text-text-primary"
              >
                Request New Export
              </button>
            </div>
          </div>
        ) : null}
      </section>

      {/* Previous exports */}
      <section className="overflow-hidden rounded-xl border border-border bg-bg-surface">
        <div className="flex items-center gap-2 border-b border-border px-6 py-4">
          <Clock className="h-4 w-4 text-primary" />
          <h2 className="text-base font-semibold text-text-primary">Previous Exports</h2>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-border text-left text-xs font-medium uppercase tracking-wide text-text-muted">
                {['Date', 'Parameters', 'Records', 'Format', 'Status', 'Action'].map((col) => (
                  <th key={col} className="px-6 py-3">
                    {col}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {PREVIOUS_EXPORTS.map((exp) => (
                <tr key={exp.id} className="hover:bg-bg-hover transition-colors">
                  <td className="whitespace-nowrap px-6 py-4">
                    <MonoValue className="text-text-muted">{exp.date.slice(0, 10)}</MonoValue>
                  </td>
                  <td className="max-w-xs px-6 py-4 text-text-secondary">{exp.parameters}</td>
                  <td className="whitespace-nowrap px-6 py-4">
                    {exp.records ? (
                      <MonoValue>{exp.records}</MonoValue>
                    ) : (
                      <span className="text-text-muted">—</span>
                    )}
                  </td>
                  <td className="whitespace-nowrap px-6 py-4 text-text-secondary">{exp.format}</td>
                  <td className="whitespace-nowrap px-6 py-4">
                    <StatusBadge
                      label={
                        exp.status === 'ready'
                          ? 'Ready'
                          : exp.status === 'processing'
                            ? 'Processing'
                            : 'Expired'
                      }
                      variant={
                        exp.status === 'ready'
                          ? 'success'
                          : exp.status === 'processing'
                            ? 'warning'
                            : 'muted'
                      }
                      dot
                    />
                  </td>
                  <td className="whitespace-nowrap px-6 py-4">
                    {exp.status === 'ready' ? (
                      <button
                        type="button"
                        className="inline-flex items-center gap-1.5 text-xs font-medium text-primary hover:text-primary-hover"
                      >
                        <Download className="h-3.5 w-3.5" />
                        Download
                      </button>
                    ) : exp.status === 'processing' ? (
                      <span className="inline-flex items-center gap-1.5 text-xs text-warning">
                        <Loader2 className="h-3.5 w-3.5 animate-spin" />
                        Processing
                      </span>
                    ) : (
                      <span className="text-xs text-text-muted">Expired</span>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  )
}
