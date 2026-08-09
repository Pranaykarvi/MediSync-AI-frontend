'use client'

import { useMemo, useState } from 'react'
import Link from 'next/link'
import {
  Activity,
  AlertTriangle,
  Brain,
  CheckCircle,
  ChevronDown,
  Database,
  FileEdit,
  FileUp,
  FolderCheck,
  FolderOpen,
  PhoneIncoming,
  Pill,
  Stethoscope,
  TestTube,
  UserCheck,
} from 'lucide-react'
import type { LucideIcon } from 'lucide-react'
import { cn, formatDate, formatRelativeTime } from '@/lib/utils'
import type { HealthEventType, HealthRecordEvent } from '@/types/patient'

interface HealthTimelineProps {
  events: HealthRecordEvent[]
  className?: string
  /** Compact view: hides the event-type filter chips (simple list). */
  compact?: boolean
}

interface EventConfig {
  icon: LucideIcon
  color: string
  label: string
}

const EVENT_CONFIG: Record<HealthEventType, EventConfig> = {
  intake_call: { icon: PhoneIncoming, color: 'var(--info)', label: 'Intake Call' },
  doctor_call: { icon: Stethoscope, color: 'var(--agent-hypothesis)', label: 'Doctor Call' },
  case_opened: { icon: FolderOpen, color: 'var(--foreground)', label: 'Case Opened' },
  case_closed: { icon: FolderCheck, color: 'var(--success)', label: 'Case Closed' },
  diagnosis_accepted: { icon: Brain, color: 'var(--agent-nlp)', label: 'Diagnosis Accepted' },
  prescription_issued: { icon: Pill, color: 'var(--agent-drug)', label: 'Prescription Issued' },
  lab_result_added: { icon: TestTube, color: 'var(--agent-lab)', label: 'Lab Result Added' },
  vitals_recorded: { icon: Activity, color: 'var(--agent-temporal)', label: 'Vitals Recorded' },
  document_uploaded: { icon: FileUp, color: 'var(--agent-imaging)', label: 'Document Uploaded' },
  vault_indexed: { icon: Database, color: 'var(--agent-epi)', label: 'Vault Indexed' },
  alert_triggered: { icon: AlertTriangle, color: 'var(--danger)', label: 'Alert Triggered' },
  specialist_referral: { icon: UserCheck, color: 'var(--agent-evidence)', label: 'Specialist Referral' },
  follow_up_completed: { icon: CheckCircle, color: 'var(--success)', label: 'Follow-up Completed' },
  clinical_note_added: { icon: FileEdit, color: 'var(--text-secondary)', label: 'Clinical Note' },
}

const FALLBACK_CONFIG: EventConfig = {
  icon: Activity,
  color: 'var(--text-secondary)',
  label: 'Event',
}

/* ---------- clinicalData helpers ---------- */

function isRecord(v: unknown): v is Record<string, unknown> {
  return typeof v === 'object' && v !== null && !Array.isArray(v)
}

function asArray(v: unknown): unknown[] {
  return Array.isArray(v) ? v : []
}

function primitiveToString(v: unknown): string | null {
  if (typeof v === 'string') return v.trim() || null
  if (typeof v === 'number') return String(v)
  if (typeof v === 'boolean') return v ? 'Yes' : 'No'
  return null
}

function pick(record: Record<string, unknown>, ...keys: string[]): unknown {
  for (const key of keys) {
    if (record[key] !== undefined && record[key] !== null) return record[key]
  }
  return undefined
}

function pickString(record: Record<string, unknown>, ...keys: string[]): string | null {
  return primitiveToString(pick(record, ...keys))
}

function humanizeKey(key: string): string {
  return key
    .replace(/([a-z0-9])([A-Z])/g, '$1 $2')
    .replace(/[_-]+/g, ' ')
    .replace(/^./, (c) => c.toUpperCase())
}

/** Flattens a record to displayable key:value string pairs, skipping empties. */
function toDisplayPairs(record: Record<string, unknown>): [string, string][] {
  const pairs: [string, string][] = []
  for (const [key, value] of Object.entries(record)) {
    if (value === null || value === undefined) continue
    const primitive = primitiveToString(value)
    if (primitive !== null) {
      pairs.push([humanizeKey(key), primitive])
      continue
    }
    if (Array.isArray(value)) {
      const items = value
        .map((v) => primitiveToString(v))
        .filter((v): v is string => v !== null)
      if (items.length > 0) pairs.push([humanizeKey(key), items.join(', ')])
      continue
    }
    if (isRecord(value)) {
      const nested = toDisplayPairs(value)
      nested.forEach(([k, v]) => pairs.push([`${humanizeKey(key)} · ${k}`, v]))
    }
  }
  return pairs
}

/* ---------- detail renderers ---------- */

function KeyValueList({ record }: { record: Record<string, unknown> }) {
  const pairs = toDisplayPairs(record)
  if (pairs.length === 0) {
    return <p className="text-xs text-tertiary">No additional details recorded.</p>
  }
  return (
    <dl className="space-y-1">
      {pairs.map(([key, value]) => (
        <div key={key} className="flex items-baseline gap-2">
          <dt className="shrink-0 font-mono text-2xs text-tertiary">{key}:</dt>
          <dd className="font-mono text-2xs text-secondary break-words min-w-0">{value}</dd>
        </div>
      ))}
    </dl>
  )
}

function PrescriptionDetails({ data }: { data: Record<string, unknown> }) {
  const drugs = asArray(pick(data, 'drugs', 'medications', 'prescriptions'))
  if (drugs.length === 0) return <KeyValueList record={data} />
  return (
    <ul className="space-y-1.5">
      {drugs.map((drug, idx) => {
        if (isRecord(drug)) {
          const name = pickString(drug, 'genericName', 'drugName', 'name', 'brandName') ?? 'Unnamed drug'
          const meta = [
            pickString(drug, 'dosage', 'dose', 'strength'),
            pickString(drug, 'frequency'),
            pickString(drug, 'duration'),
          ].filter(Boolean)
          return (
            <li key={idx} className="flex flex-wrap items-baseline gap-x-2">
              <span className="text-xs font-medium text-foreground">{name}</span>
              {meta.length > 0 && (
                <span className="font-mono text-2xs text-secondary">{meta.join(' · ')}</span>
              )}
            </li>
          )
        }
        const asString = primitiveToString(drug)
        return asString ? (
          <li key={idx} className="text-xs text-foreground">
            {asString}
          </li>
        ) : null
      })}
    </ul>
  )
}

function LabResultDetails({ data }: { data: Record<string, unknown> }) {
  const results = asArray(pick(data, 'results', 'labResults', 'tests'))
  if (results.length === 0) return <KeyValueList record={data} />
  return (
    <div className="space-y-1">
      {results.map((result, idx) => {
        if (!isRecord(result)) {
          const asString = primitiveToString(result)
          return asString ? (
            <p key={idx} className="text-xs text-secondary">
              {asString}
            </p>
          ) : null
        }
        const name = pickString(result, 'testName', 'name', 'test') ?? 'Test'
        const value = pickString(result, 'value', 'result')
        const unit = pickString(result, 'unit', 'units')
        const status = pickString(result, 'status', 'flag')
        const isFlagged =
          status !== null && /critical|abnormal|high|low|positive/i.test(status)
        return (
          <div
            key={idx}
            className={cn(
              'flex flex-wrap items-baseline gap-x-3 gap-y-0.5 rounded px-2 py-1',
              isFlagged ? 'bg-danger-bg' : 'bg-surface-secondary'
            )}
          >
            <span className="text-xs font-medium text-foreground">{name}</span>
            {value !== null && (
              <span className="font-mono text-2xs text-secondary">
                {value}
                {unit ? ` ${unit}` : ''}
              </span>
            )}
            {status !== null && (
              <span
                className={cn(
                  'font-mono text-2xs uppercase tracking-wide',
                  isFlagged ? 'text-danger font-semibold' : 'text-tertiary'
                )}
              >
                {status}
              </span>
            )}
          </div>
        )
      })}
    </div>
  )
}

function IntakeCallDetails({ data }: { data: Record<string, unknown> }) {
  const chiefComplaint = pickString(data, 'chiefComplaint', 'chief_complaint', 'complaint')
  const symptoms = asArray(pick(data, 'symptoms', 'reportedSymptoms'))
    .map((s) => primitiveToString(s))
    .filter((s): s is string => s !== null)
  const medications = asArray(pick(data, 'medications', 'currentMedications'))
    .map((m) => (isRecord(m) ? pickString(m, 'genericName', 'drugName', 'name') : primitiveToString(m)))
    .filter((m): m is string => m !== null)
  const rest = { ...data }
  for (const key of [
    'chiefComplaint',
    'chief_complaint',
    'complaint',
    'symptoms',
    'reportedSymptoms',
    'medications',
    'currentMedications',
  ]) {
    delete rest[key]
  }

  if (!chiefComplaint && symptoms.length === 0 && medications.length === 0) {
    return <KeyValueList record={data} />
  }

  return (
    <div className="space-y-2">
      {chiefComplaint && (
        <p className="text-xs text-secondary">
          <span className="font-semibold text-foreground">Chief complaint:</span> {chiefComplaint}
        </p>
      )}
      {symptoms.length > 0 && (
        <div className="flex flex-wrap items-center gap-1.5">
          <span className="text-2xs font-semibold uppercase tracking-wide text-tertiary">
            Symptoms
          </span>
          {symptoms.map((symptom) => (
            <span
              key={symptom}
              className="rounded-full border border-border-secondary bg-surface-secondary px-2 py-0.5 text-2xs text-secondary"
            >
              {symptom}
            </span>
          ))}
        </div>
      )}
      {medications.length > 0 && (
        <p className="text-xs text-secondary">
          <span className="font-semibold text-foreground">Medications:</span>{' '}
          {medications.join(', ')}
        </p>
      )}
      {Object.keys(rest).length > 0 && <KeyValueList record={rest} />}
    </div>
  )
}

function VitalsDetails({ data }: { data: Record<string, unknown> }) {
  const vitals = pick(data, 'vitals')
  return <KeyValueList record={isRecord(vitals) ? vitals : data} />
}

function DiagnosisDetails({ data }: { data: Record<string, unknown> }) {
  const name = pickString(data, 'name', 'diagnosis', 'diagnosisName')
  const icdCode = pickString(data, 'icdCode', 'icd_code', 'icd')
  const confidenceRaw = pick(data, 'confidence')
  const confidence =
    typeof confidenceRaw === 'number'
      ? `${confidenceRaw <= 1 ? Math.round(confidenceRaw * 100) : Math.round(confidenceRaw)}%`
      : primitiveToString(confidenceRaw)

  if (!name && !icdCode && !confidence) return <KeyValueList record={data} />

  return (
    <div className="space-y-1">
      {name && <p className="text-xs font-medium text-foreground">{name}</p>}
      <div className="flex flex-wrap gap-x-4 gap-y-0.5">
        {icdCode && (
          <span className="font-mono text-2xs text-secondary">ICD: {icdCode}</span>
        )}
        {confidence && (
          <span className="font-mono text-2xs text-secondary">Confidence: {confidence}</span>
        )}
      </div>
    </div>
  )
}

function EventDetails({ event }: { event: HealthRecordEvent }) {
  const data = isRecord(event.clinicalData) ? event.clinicalData : {}
  switch (event.eventType) {
    case 'prescription_issued':
      return <PrescriptionDetails data={data} />
    case 'lab_result_added':
      return <LabResultDetails data={data} />
    case 'intake_call':
      return <IntakeCallDetails data={data} />
    case 'vitals_recorded':
      return <VitalsDetails data={data} />
    case 'diagnosis_accepted':
      return <DiagnosisDetails data={data} />
    default:
      return <KeyValueList record={data} />
  }
}

/* ---------- rows ---------- */

function TimelineRow({ event }: { event: HealthRecordEvent }) {
  const [expanded, setExpanded] = useState(false)
  const config = EVENT_CONFIG[event.eventType] ?? FALLBACK_CONFIG
  const Icon = config.icon
  const hasDetails =
    isRecord(event.clinicalData) && Object.keys(event.clinicalData).length > 0

  return (
    <li className="flex gap-3">
      <span
        className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full"
        style={{
          color: config.color,
          backgroundColor: `color-mix(in srgb, ${config.color} 12%, transparent)`,
        }}
        aria-hidden
      >
        <Icon className="h-4 w-4" />
      </span>

      <div className="min-w-0 flex-1">
        <span className="block text-xs font-semibold" style={{ color: config.color }}>
          {config.label}
        </span>
        {event.summary && (
          <p className={cn('mt-0.5 text-sm text-secondary', !expanded && 'line-clamp-2')}>
            {event.summary}
          </p>
        )}
        {hasDetails && (
          <button
            type="button"
            onClick={() => setExpanded((v) => !v)}
            className="mt-1 inline-flex items-center gap-1 text-2xs font-medium text-tertiary hover:text-foreground transition-colors duration-fast"
            aria-expanded={expanded}
          >
            <ChevronDown
              className={cn('h-3 w-3 transition-transform duration-fast', expanded && 'rotate-180')}
              aria-hidden
            />
            {expanded ? 'Hide details' : 'Show details'}
          </button>
        )}
        {expanded && hasDetails && (
          <div className="mt-2 rounded-lg border border-border-secondary bg-surface-secondary/60 p-3">
            <EventDetails event={event} />
          </div>
        )}
      </div>

      <div className="flex shrink-0 flex-col items-end gap-1">
        <span
          className="font-mono text-2xs text-tertiary whitespace-nowrap"
          title={formatDate(event.recordedAt, 'dd MMM yyyy, HH:mm')}
        >
          {formatRelativeTime(event.recordedAt)}
        </span>
        {event.caseId && (
          <Link
            href={`/app/cases/${event.caseId}`}
            className="text-2xs text-info hover:underline whitespace-nowrap"
          >
            View Case
          </Link>
        )}
      </div>
    </li>
  )
}

/* ---------- main component ---------- */

export function HealthTimeline({ events, className, compact = false }: HealthTimelineProps) {
  const [activeTypes, setActiveTypes] = useState<Set<HealthEventType>>(new Set())

  const presentTypes = useMemo(() => {
    const seen = new Set<HealthEventType>()
    events.forEach((e) => seen.add(e.eventType))
    return (Object.keys(EVENT_CONFIG) as HealthEventType[]).filter((t) => seen.has(t))
  }, [events])

  const filtered = useMemo(
    () =>
      activeTypes.size === 0
        ? events
        : events.filter((e) => activeTypes.has(e.eventType)),
    [events, activeTypes]
  )

  const toggleType = (type: HealthEventType) => {
    setActiveTypes((prev) => {
      const next = new Set(prev)
      if (next.has(type)) next.delete(type)
      else next.add(type)
      return next
    })
  }

  const showFilters = !compact && presentTypes.length > 1

  return (
    <div className={className}>
      {showFilters && (
        <div
          className="mb-4 flex flex-wrap gap-1.5"
          role="group"
          aria-label="Filter timeline by event type"
        >
          <button
            type="button"
            onClick={() => setActiveTypes(new Set())}
            className={cn(
              'rounded-full px-2.5 py-1 text-2xs transition-colors duration-fast',
              activeTypes.size === 0 ? 'filter-chip-active' : 'filter-chip-inactive'
            )}
            aria-pressed={activeTypes.size === 0}
          >
            All
          </button>
          {presentTypes.map((type) => {
            const config = EVENT_CONFIG[type]
            const selected = activeTypes.has(type)
            return (
              <button
                key={type}
                type="button"
                onClick={() => toggleType(type)}
                className={cn(
                  'rounded-full px-2.5 py-1 text-2xs transition-colors duration-fast',
                  selected ? 'filter-chip-active' : 'filter-chip-inactive'
                )}
                aria-pressed={selected}
              >
                {config.label}
              </button>
            )
          })}
        </div>
      )}

      {filtered.length === 0 ? (
        <p className="text-sm text-tertiary">
          {compact ? 'No timeline events recorded.' : 'No events match the selected filters.'}
        </p>
      ) : (
        <ol className="space-y-5" aria-label="Health record timeline">
          {filtered.map((event) => (
            <TimelineRow key={event.id} event={event} />
          ))}
        </ol>
      )}
    </div>
  )
}

export default HealthTimeline
