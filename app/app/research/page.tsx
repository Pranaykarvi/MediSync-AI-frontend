'use client'

import { useState, useEffect } from 'react'
import {
  AlertTriangle,
  Download,
  Database,
  FileJson,
  FileText,
  Loader2,
  CheckCircle2,
  Clock,
  ShieldCheck,
} from 'lucide-react'
import { PageHeader } from '@/components/layout/page-header'
import { MonoValue } from '@/components/ui/mono-value'
import { StatusBadge } from '@/components/ui/status-badge'

// ── Types ──────────────────────────────────────────────────────────────────

type ExportFormat = 'fhir' | 'csv' | 'anon-csv'
type ExportStatus = 'idle' | 'processing' | 'ready'

interface IcdCondition {
  code: string
  label: string
}

interface IncludedField {
  key: string
  label: string
  defaultChecked: boolean
}

// ── Static Data ────────────────────────────────────────────────────────────

const ICD_CONDITIONS: IcdCondition[] = [
  { code: 'J18.9', label: 'Pneumonia, unspecified' },
  { code: 'B50',   label: 'Malaria (Plasmodium falciparum)' },
  { code: 'E11',   label: 'Type 2 Diabetes Mellitus' },
  { code: 'I10',   label: 'Essential Hypertension' },
  { code: 'A15',   label: 'Respiratory Tuberculosis' },
  { code: 'K29',   label: 'Gastritis' },
  { code: 'J45',   label: 'Asthma' },
  { code: 'I21',   label: 'Acute Myocardial Infarction' },
  { code: 'G43',   label: 'Migraine' },
  { code: 'O80',   label: 'Normal delivery' },
]

const EXPORT_FIELDS: IncludedField[] = [
  { key: 'age_group',        label: 'Age Group',                         defaultChecked: true },
  { key: 'gender',           label: 'Gender',                            defaultChecked: true },
  { key: 'district',         label: 'District',                          defaultChecked: true },
  { key: 'vitals_summary',   label: 'Vitals Summary',                    defaultChecked: true },
  { key: 'lab_value_ranges', label: 'Lab Value Ranges',                  defaultChecked: true },
  { key: 'primary_diagnosis',label: 'Primary Diagnosis',                 defaultChecked: true },
  { key: 'treatment_category',label: 'Treatment Category',               defaultChecked: false },
  { key: 'comorbidities',    label: 'Comorbidities',                     defaultChecked: false },
  { key: 'outcome',          label: 'Outcome (discharged/referred/deceased)', defaultChecked: false },
  { key: 'length_of_stay',   label: 'Length of Stay',                    defaultChecked: false },
]

interface PreviousExport {
  id: string
  date: string
  parameters: string
  records: string | null
  format: string
  status: 'ready' | 'processing' | 'expired'
}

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
    date: '2026-07-04 09:15',
    parameters: 'Pneumonia cases Q2 2026',
    records: null,
    format: 'Anonymized CSV',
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

// ── Main Component ─────────────────────────────────────────────────────────

export default function ResearchPage() {
  // Date range
  const [dateFrom, setDateFrom] = useState('2026-01-01')
  const [dateTo, setDateTo]     = useState('2026-07-04')

  // Condition multi-select
  const [selectedConditions, setSelectedConditions] = useState<Set<string>>(new Set())

  // Fields to include
  const [selectedFields, setSelectedFields] = useState<Set<string>>(
    new Set(EXPORT_FIELDS.filter((f) => f.defaultChecked).map((f) => f.key))
  )

  // Export format
  const [exportFormat, setExportFormat] = useState<ExportFormat>('csv')

  // Estimated record count
  const [estimatedCount, setEstimatedCount] = useState<number | null>(1247)
  const [isCalculating, setIsCalculating]   = useState(false)

  // Export lifecycle
  const [exportStatus, setExportStatus] = useState<ExportStatus>('idle')

  // Governance form
  const [institution, setInstitution] = useState('')
  const [irbNumber, setIrbNumber]     = useState('')

  // ── Recalculate estimated count on filter change ──────────────────────────
  useEffect(() => {
    setIsCalculating(true)
    const timer = setTimeout(() => {
      const count = selectedConditions.size * 200 + 847
      setEstimatedCount(count)
      setIsCalculating(false)
    }, 500)
    return () => clearTimeout(timer)
  }, [dateFrom, dateTo, selectedConditions, selectedFields])

  // ── Handlers ──────────────────────────────────────────────────────────────

  function toggleCondition(code: string) {
    setSelectedConditions((prev) => {
      const next = new Set(prev)
      next.has(code) ? next.delete(code) : next.add(code)
      return next
    })
  }

  function toggleField(key: string) {
    setSelectedFields((prev) => {
      const next = new Set(prev)
      next.has(key) ? next.delete(key) : next.add(key)
      return next
    })
  }

  function handleRequestExport() {
    setExportStatus('processing')
    setTimeout(() => setExportStatus('ready'), 2000)
  }

  function handleReset() {
    setExportStatus('idle')
  }

  // ── Format label helper ───────────────────────────────────────────────────
  function formatLabel(fmt: ExportFormat): string {
    if (fmt === 'fhir')    return 'FHIR R4 JSON'
    if (fmt === 'csv')     return 'CSV'
    return 'Anonymized CSV'
  }

  // ── Render ────────────────────────────────────────────────────────────────

  return (
    <div className="space-y-6">
      <PageHeader
        title="Research & Data Export"
        subtitle="De-identified population health data"
      />

      {/* ── Alert Banner ─────────────────────────────────────────────────── */}
      <div className="rounded-lg border border-amber-500/30 bg-amber-500/10 px-4 py-3 flex items-start gap-3 mb-6">
        <AlertTriangle className="h-4 w-4 text-amber-400 mt-0.5 shrink-0" />
        <p className="text-sm text-amber-300 leading-relaxed">
          All exports are de-identified per DPDP Act 2023 requirements. Personal identifiers are
          removed or pseudonymized before any data leaves the system.
        </p>
      </div>

      {/* ── Dataset Builder ───────────────────────────────────────────────── */}
      <div
        className="rounded-lg border p-6 space-y-6"
        style={{
          background: 'var(--color-bg-surface)',
          borderColor: 'var(--color-border)',
        }}
      >
        <div className="flex items-center gap-2">
          <Database className="h-4 w-4 text-[var(--color-primary)]" />
          <h2 className="text-base font-semibold text-[var(--color-text-primary)]">
            Configure Dataset
          </h2>
        </div>

        {/* Row 1 — Date Range */}
        <div className="space-y-2">
          <label className="text-xs font-medium text-[var(--color-text-secondary)] uppercase tracking-wide">
            Date Range
          </label>
          <div className="flex items-center gap-3">
            <div className="flex-1 space-y-1">
              <span className="text-xs text-[var(--color-text-muted)]">From</span>
              <input
                type="date"
                value={dateFrom}
                onChange={(e) => setDateFrom(e.target.value)}
                className="w-full rounded-md border px-3 py-2 text-sm bg-[var(--color-bg-elevated)] border-[var(--color-border)] text-[var(--color-text-primary)] focus:outline-none focus:ring-1 focus:ring-[var(--color-primary)]"
              />
            </div>
            <div className="flex-1 space-y-1">
              <span className="text-xs text-[var(--color-text-muted)]">To</span>
              <input
                type="date"
                value={dateTo}
                onChange={(e) => setDateTo(e.target.value)}
                className="w-full rounded-md border px-3 py-2 text-sm bg-[var(--color-bg-elevated)] border-[var(--color-border)] text-[var(--color-text-primary)] focus:outline-none focus:ring-1 focus:ring-[var(--color-primary)]"
              />
            </div>
          </div>
        </div>

        {/* Row 2 — Condition Filter */}
        <div className="space-y-2">
          <label className="text-xs font-medium text-[var(--color-text-secondary)] uppercase tracking-wide">
            Condition Filter
          </label>
          <div
            className="rounded-md border max-h-40 overflow-y-auto p-2 space-y-1"
            style={{
              background: 'var(--color-bg-elevated)',
              borderColor: 'var(--color-border)',
            }}
          >
            {ICD_CONDITIONS.map((condition) => (
              <label
                key={condition.code}
                className="flex items-center gap-2.5 px-2 py-1.5 rounded cursor-pointer hover:bg-white/5 transition-colors"
              >
                <input
                  type="checkbox"
                  checked={selectedConditions.has(condition.code)}
                  onChange={() => toggleCondition(condition.code)}
                  className="h-3.5 w-3.5 rounded border-[var(--color-border)] accent-[var(--color-primary)]"
                />
                <MonoValue className="text-[var(--color-primary)]">{condition.code}</MonoValue>
                <span className="text-sm text-[var(--color-text-secondary)]">{condition.label}</span>
              </label>
            ))}
          </div>
          {selectedConditions.size === 0 && (
            <p className="text-xs text-[var(--color-text-muted)]">No filter applied — all conditions included</p>
          )}
          {selectedConditions.size > 0 && (
            <p className="text-xs text-[var(--color-text-muted)]">
              {selectedConditions.size} condition{selectedConditions.size > 1 ? 's' : ''} selected
            </p>
          )}
        </div>

        {/* Row 3 — Fields to Include */}
        <div className="space-y-2">
          <label className="text-xs font-medium text-[var(--color-text-secondary)] uppercase tracking-wide">
            Fields to Include
          </label>
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-1.5">
            {EXPORT_FIELDS.map((field) => (
              <label
                key={field.key}
                className="flex items-center gap-2 px-2 py-1.5 rounded cursor-pointer hover:bg-white/5 transition-colors"
              >
                <input
                  type="checkbox"
                  checked={selectedFields.has(field.key)}
                  onChange={() => toggleField(field.key)}
                  className="h-3.5 w-3.5 rounded border-[var(--color-border)] accent-[var(--color-primary)] shrink-0"
                />
                <span className="text-sm text-[var(--color-text-secondary)] leading-snug">{field.label}</span>
              </label>
            ))}
          </div>
          <p className="text-xs text-[var(--color-text-muted)] mt-1">
            Patient name, ABHA ID, phone, and address are always excluded.
          </p>
        </div>

        {/* Row 4 — Export Format */}
        <div className="space-y-2">
          <label className="text-xs font-medium text-[var(--color-text-secondary)] uppercase tracking-wide">
            Export Format
          </label>
          <div className="flex items-center gap-4">
            {(
              [
                { value: 'fhir',     label: 'FHIR R4 JSON', Icon: FileJson },
                { value: 'csv',      label: 'CSV',          Icon: FileText },
                { value: 'anon-csv', label: 'Anonymized CSV', Icon: FileText },
              ] as { value: ExportFormat; label: string; Icon: typeof FileJson }[]
            ).map(({ value, label, Icon }) => (
              <label
                key={value}
                className="flex items-center gap-2 cursor-pointer"
              >
                <input
                  type="radio"
                  name="export-format"
                  value={value}
                  checked={exportFormat === value}
                  onChange={() => setExportFormat(value)}
                  className="accent-[var(--color-primary)]"
                />
                <Icon className="h-3.5 w-3.5 text-[var(--color-text-muted)]" />
                <span className="text-sm text-[var(--color-text-secondary)]">{label}</span>
              </label>
            ))}
          </div>
        </div>

        {/* Row 5 — Estimated Records */}
        <div
          className="rounded-md border px-4 py-3 flex items-center gap-3"
          style={{
            background: 'var(--color-bg-elevated)',
            borderColor: 'var(--color-border)',
          }}
        >
          <Database className="h-4 w-4 text-[var(--color-text-muted)] shrink-0" />
          {isCalculating ? (
            <div className="flex items-center gap-2 text-sm text-[var(--color-text-muted)]">
              <Loader2 className="h-3.5 w-3.5 animate-spin" />
              Calculating...
            </div>
          ) : (
            <p className="text-sm text-[var(--color-text-secondary)]">
              <MonoValue className="text-[var(--color-text-primary)] mr-1">
                ~{estimatedCount?.toLocaleString()}
              </MonoValue>
              records match your filters
            </p>
          )}
        </div>

        {/* Row 6 — Request Export button / states */}
        {exportStatus === 'idle' && (
          <button
            onClick={handleRequestExport}
            className="w-full rounded-md bg-[var(--color-primary)] px-4 py-2.5 text-sm font-medium text-white hover:bg-blue-500 transition-colors"
          >
            Request Export
          </button>
        )}

        {exportStatus === 'processing' && (
          <button
            disabled
            className="w-full rounded-md bg-[var(--color-primary)] px-4 py-2.5 text-sm font-medium text-white opacity-70 flex items-center justify-center gap-2 cursor-not-allowed"
          >
            <Loader2 className="h-4 w-4 animate-spin" />
            Processing export...
          </button>
        )}

        {exportStatus === 'ready' && (
          <div className="rounded-md border border-emerald-500/20 bg-emerald-500/10 p-4 space-y-3">
            <div className="flex items-center gap-2">
              <CheckCircle2 className="h-4 w-4 text-emerald-400" />
              <span className="text-sm font-medium text-emerald-400">Export ready</span>
            </div>
            <div className="flex items-center gap-3">
              <button className="flex items-center gap-2 rounded-md bg-emerald-600 px-4 py-2 text-sm font-medium text-white hover:bg-emerald-500 transition-colors">
                <Download className="h-3.5 w-3.5" />
                Download Export ({formatLabel(exportFormat)})
              </button>
              <button
                onClick={handleReset}
                className="rounded-md border border-[var(--color-border)] px-4 py-2 text-sm font-medium text-[var(--color-text-secondary)] hover:text-[var(--color-text-primary)] transition-colors"
              >
                Request New Export
              </button>
            </div>
          </div>
        )}
      </div>

      {/* ── Previous Exports ──────────────────────────────────────────────── */}
      <div
        className="rounded-lg border"
        style={{
          background: 'var(--color-bg-surface)',
          borderColor: 'var(--color-border)',
        }}
      >
        <div className="px-6 py-4 border-b flex items-center gap-2" style={{ borderColor: 'var(--color-border)' }}>
          <Clock className="h-4 w-4 text-[var(--color-primary)]" />
          <h2 className="text-base font-semibold text-[var(--color-text-primary)]">Previous Exports</h2>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b" style={{ borderColor: 'var(--color-border)' }}>
                {['Date', 'Parameters', 'Records', 'Format', 'Status', 'Action'].map((col) => (
                  <th
                    key={col}
                    className="px-6 py-3 text-left text-xs font-medium text-[var(--color-text-muted)] uppercase tracking-wide"
                  >
                    {col}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y" style={{ borderColor: 'var(--color-border)' }}>
              {PREVIOUS_EXPORTS.map((exp) => (
                <tr
                  key={exp.id}
                  className="hover:bg-white/[0.02] transition-colors"
                  style={{ borderColor: 'var(--color-border)' }}
                >
                  <td className="px-6 py-4 whitespace-nowrap">
                    <MonoValue className="text-[var(--color-text-muted)]">{exp.date}</MonoValue>
                  </td>
                  <td className="px-6 py-4 text-[var(--color-text-secondary)] max-w-xs">
                    {exp.parameters}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    {exp.records ? (
                      <MonoValue className="text-[var(--color-text-primary)]">{exp.records}</MonoValue>
                    ) : (
                      <span className="text-[var(--color-text-muted)]">—</span>
                    )}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-[var(--color-text-secondary)]">
                    {exp.format}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    {exp.status === 'ready' && (
                      <StatusBadge label="Ready" variant="success" dot />
                    )}
                    {exp.status === 'processing' && (
                      <div className="flex items-center gap-1.5">
                        <StatusBadge label="Processing" variant="warning" dot />
                      </div>
                    )}
                    {exp.status === 'expired' && (
                      <StatusBadge label="Expired" variant="muted" />
                    )}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    {exp.status === 'ready' && (
                      <button className="flex items-center gap-1.5 text-xs font-medium text-[var(--color-primary)] hover:text-blue-400 transition-colors">
                        <Download className="h-3.5 w-3.5" />
                        Download
                      </button>
                    )}
                    {exp.status === 'processing' && (
                      <div className="flex items-center gap-1.5 text-xs text-amber-400">
                        <Loader2 className="h-3.5 w-3.5 animate-spin" />
                        Processing...
                      </div>
                    )}
                    {exp.status === 'expired' && (
                      <span className="text-xs text-[var(--color-text-muted)]">Expired</span>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* ── Data Governance Panel ─────────────────────────────────────────── */}
      <div
        className="rounded-lg border p-6"
        style={{
          background: 'var(--color-bg-surface)',
          borderColor: 'var(--color-border)',
        }}
      >
        <div className="flex items-center gap-2 mb-6">
          <ShieldCheck className="h-4 w-4 text-[var(--color-primary)]" />
          <h2 className="text-base font-semibold text-[var(--color-text-primary)]">
            Data Governance
          </h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          {/* Left — governance info */}
          <div className="space-y-4">
            <div className="space-y-1">
              <p className="text-xs font-medium text-[var(--color-text-muted)] uppercase tracking-wide">
                De-identification Method
              </p>
              <div className="flex items-center gap-2">
                <p className="text-sm text-[var(--color-text-primary)]">
                  Safe Harbour (HIPAA-equivalent)
                </p>
                <StatusBadge label="Info" variant="info" />
              </div>
            </div>

            <div className="space-y-1">
              <p className="text-xs font-medium text-[var(--color-text-muted)] uppercase tracking-wide">
                Consent Basis
              </p>
              <p className="text-sm text-[var(--color-text-secondary)]">
                Research exemption under DPDP Act 2023, Section 17
              </p>
            </div>

            <div className="space-y-1">
              <p className="text-xs font-medium text-[var(--color-text-muted)] uppercase tracking-wide">
                Data Residency
              </p>
              <p className="text-sm text-[var(--color-text-secondary)]">
                India (AWS Mumbai{' '}
                <MonoValue className="text-[var(--color-text-primary)]">ap-south-1</MonoValue>)
              </p>
            </div>
          </div>

          {/* Right — governance form */}
          <div className="space-y-4">
            <div className="space-y-1.5">
              <label className="text-xs font-medium text-[var(--color-text-secondary)]">
                Institutional Affiliation <span className="text-red-400">*</span>
              </label>
              <input
                type="text"
                value={institution}
                onChange={(e) => setInstitution(e.target.value)}
                placeholder="e.g., AIIMS New Delhi"
                required
                className="w-full rounded-md border px-3 py-2 text-sm bg-[var(--color-bg-elevated)] border-[var(--color-border)] text-[var(--color-text-primary)] placeholder-[var(--color-text-muted)] focus:outline-none focus:ring-1 focus:ring-[var(--color-primary)]"
              />
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-medium text-[var(--color-text-secondary)]">
                IRB / Ethics Approval Number
              </label>
              <input
                type="text"
                value={irbNumber}
                onChange={(e) => setIrbNumber(e.target.value)}
                placeholder="IRB-2026-XXXX"
                className="w-full rounded-md border px-3 py-2 text-sm bg-[var(--color-bg-elevated)] border-[var(--color-border)] text-[var(--color-text-primary)] placeholder-[var(--color-text-muted)] focus:outline-none focus:ring-1 focus:ring-[var(--color-primary)]"
              />
            </div>

            <p className="text-xs text-[var(--color-text-muted)]">
              Required fields before export is processed.
            </p>
          </div>
        </div>
      </div>
    </div>
  )
}
