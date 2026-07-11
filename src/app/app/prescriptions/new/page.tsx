'use client'

import { useMemo, useState } from 'react'
import {
  AlertTriangle,
  CheckCircle,
  Search,
  Trash2,
} from 'lucide-react'
import { toast } from 'sonner'
import { PageHeader } from '@/components/layout/PageHeader'
import { DrugSearchInput } from '@/components/forms'
import type { DrugOption } from '@/components/forms/drug-search'
import { MonoValue } from '@/components/ui/MonoValue'
import { LoadingSkeleton } from '@/components/ui/LoadingSkeleton'
import { usePatients } from '@/hooks/usePatients'
import { useCreatePrescription } from '@/hooks/usePrescriptions'
import { cn, formatDate } from '@/lib/utils'
import type { Patient } from '@/types/patient'
import type { PrescribedDrug } from '@/types/prescription'

interface DrugRow extends PrescribedDrug {
  rowKey: string
}

const FREQUENCIES = ['OD', 'BD', 'TDS', 'QDS', 'PRN', 'SOS', 'STAT']
const ROUTES: PrescribedDrug['route'][] = [
  'oral',
  'iv',
  'im',
  'topical',
  'inhaled',
  'sublingual',
]

let rowCounter = 0
function newRowKey() {
  rowCounter += 1
  return `row-${rowCounter}`
}

function detectInteractions(drugs: DrugRow[]): string[] {
  const warnings: string[] = []
  const names = drugs.map((d) => d.brandName.toLowerCase())

  for (let i = 0; i < names.length; i++) {
    for (let j = i + 1; j < names.length; j++) {
      const a = drugs[i].brandName
      const b = drugs[j].brandName
      if (
        (names[i].includes('aspirin') && names[j].includes('warfarin')) ||
        (names[j].includes('aspirin') && names[i].includes('warfarin'))
      ) {
        warnings.push(`${a} + ${b}: increased bleeding risk`)
      }
      if (
        (names[i].includes('metformin') && names[j].includes('contrast')) ||
        (names[j].includes('metformin') && names[i].includes('contrast'))
      ) {
        warnings.push(`${a} + ${b}: hold metformin around contrast imaging`)
      }
    }
  }

  return warnings
}

const inputClass =
  'w-full rounded-md border border-border-primary bg-surface-secondary px-3 py-2 text-sm text-foreground placeholder:text-tertiary focus:outline-none focus:border-foreground'
const cardClass = 'rounded-xl border border-border-primary bg-background p-6'

export default function NewPrescriptionPage() {
  const [patientQuery, setPatientQuery] = useState('')
  const [selectedPatient, setSelectedPatient] = useState<Patient | null>(null)
  const [diagnosis, setDiagnosis] = useState('')
  const [icdCode, setIcdCode] = useState('')
  const [drugs, setDrugs] = useState<DrugRow[]>([])
  const [showPreview, setShowPreview] = useState(false)
  const [issuedRx, setIssuedRx] = useState<{ id: string; patientName: string } | null>(null)

  const { data: patients, isLoading: patientsLoading } = usePatients(
    patientQuery.length >= 2 ? patientQuery : undefined
  )
  const createMutation = useCreatePrescription()

  const interactions = useMemo(() => detectInteractions(drugs), [drugs])
  const totalCost = drugs.reduce((sum, d) => sum + (d.estimatedCostINR || 0), 0)
  const canIssue = Boolean(selectedPatient && diagnosis && drugs.length > 0)

  function handleDrugSelect(drug: DrugOption) {
    setDrugs((prev) => [
      ...prev,
      {
        rowKey: newRowKey(),
        id: `DRUG-${Date.now()}-${prev.length}`,
        brandName: drug.name,
        genericName: drug.genericName,
        dosage: '',
        frequency: 'OD',
        duration: '7 days',
        route: 'oral',
        isNlem: drug.isNlem,
        estimatedCostINR: drug.isNlem ? 45 : 120,
      },
    ])
  }

  function updateDrug(rowKey: string, patch: Partial<DrugRow>) {
    setDrugs((prev) => prev.map((d) => (d.rowKey === rowKey ? { ...d, ...patch } : d)))
  }

  function removeDrug(rowKey: string) {
    setDrugs((prev) => prev.filter((d) => d.rowKey !== rowKey))
  }

  async function handleIssue() {
    if (!selectedPatient || !diagnosis || drugs.length === 0) return

    try {
      const created = await createMutation.mutateAsync({
        caseId: `CASE-${selectedPatient.id}`,
        patientId: selectedPatient.id,
        doctorId: 'DOC-001',
        doctorName: 'Dr. Vikram Anand',
        diagnosisIcdCode: icdCode || 'R69',
        diagnosisName: diagnosis,
        drugs: drugs.map(({ rowKey: _rowKey, ...drug }) => drug),
      })
      toast.success('Prescription issued successfully')
      setIssuedRx({ id: created.id, patientName: selectedPatient.name })
    } catch {
      toast.error('Failed to issue prescription')
    }
  }

  if (issuedRx) {
    return (
      <div className="flex flex-col items-center justify-center py-24 text-center">
        <div className="mb-4 flex h-16 w-16 items-center justify-center rounded-full border border-success/30 bg-background">
          <CheckCircle className="h-8 w-8 text-success" aria-hidden />
        </div>
        <h2 className="mb-2 font-display text-xl font-semibold text-foreground">Prescription Issued</h2>
        <p className="mb-2 text-secondary">For {issuedRx.patientName}</p>
        <MonoValue size="xs" className="mb-6 text-tertiary">
          Rx ID: {issuedRx.id}
        </MonoValue>
        <button
          type="button"
          onClick={() => {
            setIssuedRx(null)
            setSelectedPatient(null)
            setDiagnosis('')
            setIcdCode('')
            setDrugs([])
            setShowPreview(false)
          }}
          className="rounded-md border border-border-primary px-4 py-2 text-sm font-medium text-secondary hover:text-foreground transition-colors"
        >
          New Prescription
        </button>
      </div>
    )
  }

  return (
    <div className="mx-auto max-w-4xl space-y-6">
      <PageHeader title="New Prescription" subtitle="Issue a new prescription for a patient" />

      {/* Patient search */}
      <section className={cardClass}>
        <h2 className="mb-3 text-sm font-semibold uppercase tracking-wide text-secondary">
          Patient
        </h2>
        {selectedPatient ? (
          <div className="flex items-center justify-between gap-4">
            <div>
              <p className="font-medium text-foreground">{selectedPatient.name}</p>
              <p className="text-xs text-tertiary">
                {selectedPatient.id}
                {selectedPatient.abhaId ? (
                  <>
                    {' '}
                    · ABHA: <MonoValue size="xs">{selectedPatient.abhaId}</MonoValue>
                  </>
                ) : null}
              </p>
            </div>
            <button
              type="button"
              onClick={() => setSelectedPatient(null)}
              className="text-xs text-tertiary hover:text-secondary"
            >
              Change
            </button>
          </div>
        ) : (
          <div className="space-y-2">
            <div className="relative">
              <Search
                className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-tertiary"
                aria-hidden
              />
              <input
                type="search"
                value={patientQuery}
                onChange={(e) => setPatientQuery(e.target.value)}
                placeholder="Search patient by name or ABHA ID…"
                aria-label="Search patient"
                className={cn(inputClass, 'pl-9')}
              />
            </div>
            {patientsLoading && patientQuery.length >= 2 ? (
              <LoadingSkeleton variant="table" rows={2} cols={1} />
            ) : null}
            {patientQuery.length >= 2 && patients && patients.length > 0 ? (
              <ul className="max-h-48 overflow-y-auto rounded-md border border-border-primary bg-surface-secondary">
                {patients.map((p) => (
                  <li key={p.id}>
                    <button
                      type="button"
                      onClick={() => {
                        setSelectedPatient(p)
                        setPatientQuery('')
                      }}
                      className="flex w-full flex-col px-3 py-2.5 text-left hover:bg-surface-secondary transition-colors"
                    >
                      <span className="text-sm font-medium text-foreground">{p.name}</span>
                      <span className="text-xs text-tertiary">
                        {p.age}y · {p.location.district}
                        {p.abhaId ? ` · ABHA ${p.abhaId}` : ''}
                      </span>
                    </button>
                  </li>
                ))}
              </ul>
            ) : null}
            {patientQuery.length >= 2 && !patientsLoading && patients?.length === 0 ? (
              <p className="text-xs text-tertiary">No patients match your search.</p>
            ) : null}
          </div>
        )}
      </section>

      {/* Diagnosis */}
      <section className={cardClass}>
        <h2 className="mb-3 text-sm font-semibold uppercase tracking-wide text-secondary">
          Diagnosis
        </h2>
        <div className="grid gap-3 sm:grid-cols-[1fr_140px]">
          <input
            type="text"
            value={diagnosis}
            onChange={(e) => setDiagnosis(e.target.value)}
            placeholder="e.g. Plasmodium falciparum Malaria"
            aria-label="Diagnosis"
            className={inputClass}
          />
          <input
            type="text"
            value={icdCode}
            onChange={(e) => setIcdCode(e.target.value)}
            placeholder="ICD code"
            aria-label="ICD code"
            className={inputClass}
          />
        </div>
      </section>

      {/* Drugs */}
      <section className={cardClass}>
        <h2 className="mb-3 text-sm font-semibold uppercase tracking-wide text-secondary">
          Drugs
        </h2>
        <DrugSearchInput
          onSelect={handleDrugSelect}
          selectedDrugs={drugs.map((d) => d.brandName)}
          className="mb-4"
        />

        <div className="space-y-3">
          {drugs.map((drug, idx) => (
            <div
              key={drug.rowKey}
              className="rounded-lg border border-border-primary bg-surface-secondary p-4"
            >
              <div className="mb-3 flex items-center justify-between">
                <span className="text-xs font-semibold text-tertiary">Drug {idx + 1}</span>
                <button
                  type="button"
                  onClick={() => removeDrug(drug.rowKey)}
                  className="text-tertiary hover:text-danger transition-colors"
                  aria-label={`Remove drug ${idx + 1}`}
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              </div>
              <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
                <div>
                  <label className="mb-1 block text-xs text-tertiary">Name</label>
                  <p className="text-sm font-medium text-foreground">{drug.brandName}</p>
                  <p className="text-xs text-tertiary">{drug.genericName}</p>
                </div>
                <div>
                  <label className="mb-1 block text-xs text-tertiary">Dosage</label>
                  <input
                    value={drug.dosage}
                    onChange={(e) => updateDrug(drug.rowKey, { dosage: e.target.value })}
                    placeholder="e.g. 500mg"
                    className={inputClass}
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs text-tertiary">Frequency</label>
                  <select
                    value={drug.frequency}
                    onChange={(e) => updateDrug(drug.rowKey, { frequency: e.target.value })}
                    className={inputClass}
                  >
                    {FREQUENCIES.map((f) => (
                      <option key={f} value={f}>
                        {f}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="mb-1 block text-xs text-tertiary">Duration</label>
                  <input
                    value={drug.duration}
                    onChange={(e) => updateDrug(drug.rowKey, { duration: e.target.value })}
                    placeholder="e.g. 7 days"
                    className={inputClass}
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs text-tertiary">Route</label>
                  <select
                    value={drug.route}
                    onChange={(e) =>
                      updateDrug(drug.rowKey, { route: e.target.value as PrescribedDrug['route'] })
                    }
                    className={inputClass}
                  >
                    {ROUTES.map((r) => (
                      <option key={r} value={r}>
                        {r}
                      </option>
                    ))}
                  </select>
                </div>
              </div>
            </div>
          ))}

          {drugs.length === 0 ? (
            <p className="rounded-lg border border-dashed border-border-primary/60 py-8 text-center text-sm text-tertiary">
              Search and add drugs using the field above.
            </p>
          ) : null}
        </div>
      </section>

      {/* Interaction warnings */}
      {interactions.length > 0 ? (
        <div className="rounded-xl border border-warning/40 border-l-[3px] border-l-warning bg-background p-4">
          <div className="mb-2 flex items-center gap-2">
            <AlertTriangle className="h-4 w-4 text-warning" aria-hidden />
            <h3 className="text-sm font-semibold text-warning">Drug Interaction Warning</h3>
          </div>
          <ul className="space-y-1 text-sm text-warning/80">
            {interactions.map((w) => (
              <li key={w}>{w}</li>
            ))}
          </ul>
        </div>
      ) : null}

      {/* Preview */}
      {showPreview && canIssue ? (
        <section className={cardClass}>
          <h2 className="mb-3 text-sm font-semibold uppercase tracking-wide text-secondary">
            Preview
          </h2>
          <div className="space-y-2 text-sm">
            <p>
              <span className="text-tertiary">Patient: </span>
              <span className="text-foreground">{selectedPatient?.name}</span>
            </p>
            <p>
              <span className="text-tertiary">Diagnosis: </span>
              <span className="text-foreground">{diagnosis}</span>
              {icdCode ? (
                <MonoValue size="xs" className="ml-2 text-tertiary">
                  {icdCode}
                </MonoValue>
              ) : null}
            </p>
            <p>
              <span className="text-tertiary">Issued: </span>
              <MonoValue className="text-secondary">{formatDate(new Date().toISOString())}</MonoValue>
            </p>
            <ul className="mt-3 space-y-1 border-t border-border-primary pt-3">
              {drugs.map((d) => (
                <li key={d.rowKey} className="text-secondary">
                  {d.brandName} — {d.dosage || '—'} {d.frequency} ({d.route})
                </li>
              ))}
            </ul>
            {totalCost > 0 ? (
              <p className="pt-2">
                <span className="text-tertiary">Est. cost: </span>
                <MonoValue className="font-semibold text-foreground">₹{totalCost}</MonoValue>
              </p>
            ) : null}
          </div>
        </section>
      ) : null}

      {/* Actions */}
      <div className="flex justify-end gap-3 pb-8">
        <button
          type="button"
          onClick={() => setShowPreview((v) => !v)}
          disabled={!canIssue}
          className="rounded-md border border-border-primary px-4 py-2 text-sm font-medium text-secondary hover:text-foreground disabled:opacity-40 transition-colors"
        >
          {showPreview ? 'Hide Preview' : 'Preview'}
        </button>
        <button
          type="button"
          onClick={handleIssue}
          disabled={!canIssue || createMutation.isPending}
          className="rounded-md btn-primary disabled:opacity-40 transition-colors"
        >
          {createMutation.isPending ? 'Issuing…' : 'Sign & Issue Prescription'}
        </button>
      </div>
    </div>
  )
}
