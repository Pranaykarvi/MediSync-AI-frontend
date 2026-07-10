'use client'

import { use } from 'react'
import { PrintLayout } from '@/components/ui/print-layout'
import { MonoValue } from '@/components/ui/MonoValue'
import { LoadingSkeleton } from '@/components/ui/LoadingSkeleton'
import { EmptyState } from '@/components/ui/EmptyState'
import { useCase } from '@/hooks/useCases'
import { latestVitals } from '@/lib/clinical-utils'
import { formatDate, formatConfidence } from '@/lib/utils'
import type { TriageLevel } from '@/types/case'

const TRIAGE_PRINT: Record<TriageLevel, string> = {
  green: 'Non-Urgent (Green)',
  yellow: 'Urgent (Yellow)',
  orange: 'Semi-Critical (Orange)',
  red: 'Critical (Red)',
}

export default function CasePrintPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params)
  const { data: caseData, isLoading, isError } = useCase(id)

  if (isLoading) {
    return <LoadingSkeleton variant="page" />
  }

  if (isError || !caseData) {
    return (
      <EmptyState
        title="Case not found"
        description={`Unable to print case ${id}.`}
      />
    )
  }

  const latest = latestVitals(caseData.vitals)
  const accepted = caseData.differential.find((d) => d.doctorDecision === 'accepted')
  const topDiagnosis = accepted ?? caseData.differential[0]

  return (
    <PrintLayout title="Clinical Case Summary" className="p-8 print:p-0">
      <div className="no-print mb-6 flex justify-end">
        <button
          type="button"
          onClick={() => window.print()}
          className="rounded-md border border-border-secondary px-4 py-2 text-sm font-medium text-foreground hover:bg-surface-secondary transition-colors duration-fast"
          aria-label="Print or save as PDF"
        >
          Print / Save as PDF
        </button>
      </div>

      <header className="mb-6 border-b-2 border-border-primary pb-4">
        <div className="flex justify-between items-start gap-4">
          <div>
            <h1 className="font-display text-xl font-bold text-foreground">MediSync AI — Clinical Case Summary</h1>
            <p className="text-sm text-secondary mt-1">
              Generated: {formatDate(new Date().toISOString(), 'dd MMM yyyy, HH:mm')}
            </p>
          </div>
          <div className="text-right">
            <p className="text-sm font-semibold text-foreground">Case ID</p>
            <MonoValue size="sm">{caseData.id}</MonoValue>
          </div>
        </div>
      </header>

      <section className="mb-6 grid grid-cols-1 sm:grid-cols-2 gap-6">
        <div>
          <h2 className="text-sm font-bold uppercase tracking-wide text-tertiary mb-2">
            Patient Information
          </h2>
          <table className="w-full text-sm">
            <tbody>
              {[
                ['Name', caseData.patientName ?? '—'],
                ['Patient ID', caseData.patientId],
                ['Language', caseData.language],
                ['Department', caseData.department],
              ].map(([label, value]) => (
                <tr key={label} className="border-b border-border-secondary">
                  <td className="py-1.5 pr-4 font-medium text-secondary w-36">{label}</td>
                  <td className="py-1.5 text-foreground">{value}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <div>
          <h2 className="text-sm font-bold uppercase tracking-wide text-tertiary mb-2">
            Case Details
          </h2>
          <table className="w-full text-sm">
            <tbody>
              {[
                ['Triage', TRIAGE_PRINT[caseData.triageLevel]],
                ['Status', caseData.status.replace('_', ' ')],
                ['Pipeline', caseData.pipelineStatus],
                ['Opened', formatDate(caseData.createdAt, 'dd MMM yyyy')],
                ['Physician', caseData.assignedDoctorName],
                ['Agent Agreement', formatConfidence(caseData.interAgentAgreementScore)],
              ].map(([label, value]) => (
                <tr key={label} className="border-b border-border-secondary">
                  <td className="py-1.5 pr-4 font-medium text-secondary w-36">{label}</td>
                  <td className="py-1.5 text-foreground capitalize">{value}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      <section className="mb-6">
        <h2 className="text-sm font-bold uppercase tracking-wide text-tertiary mb-2">
          Chief Complaint
        </h2>
        <div className="rounded border border-border-secondary bg-surface-secondary p-3 text-sm text-foreground">
          {caseData.chiefComplaint}
        </div>
      </section>

      {latest && (
        <section className="mb-6">
          <h2 className="text-sm font-bold uppercase tracking-wide text-tertiary mb-2">Vitals</h2>
          <table className="w-full text-sm border border-border-secondary">
            <thead>
              <tr className="border-b border-border-secondary">
                {['Blood Pressure', 'Heart Rate', 'Respiratory Rate', 'Temperature', 'SpO₂', 'Weight'].map(
                  (h) => (
                    <th key={h} className="px-3 py-2 text-left text-xs font-semibold text-tertiary">
                      {h}
                    </th>
                  )
                )}
              </tr>
            </thead>
            <tbody>
              <tr>
                <td className="px-3 py-2">
                  <MonoValue size="sm">
                    {latest.bpSystolic}/{latest.bpDiastolic} mmHg
                  </MonoValue>
                </td>
                <td className="px-3 py-2">
                  <MonoValue size="sm">{latest.heartRate} bpm</MonoValue>
                </td>
                <td className="px-3 py-2">
                  <MonoValue size="sm">{latest.respiratoryRate} /min</MonoValue>
                </td>
                <td className="px-3 py-2">
                  <MonoValue size="sm">{latest.temperatureCelsius} °C</MonoValue>
                </td>
                <td className="px-3 py-2">
                  <MonoValue size="sm">{latest.spo2}%</MonoValue>
                </td>
                <td className="px-3 py-2">
                  <MonoValue size="sm">{latest.weightKg} kg</MonoValue>
                </td>
              </tr>
            </tbody>
          </table>
        </section>
      )}

      <section className="mb-6">
        <h2 className="text-sm font-bold uppercase tracking-wide text-tertiary mb-2">
          AI Differential Diagnosis
        </h2>
        <table className="w-full text-sm border border-border-secondary">
          <thead>
            <tr className="border-b border-border-secondary">
              {['Rank', 'Diagnosis', 'ICD Code', 'Confidence', 'Decision'].map((h) => (
                <th key={h} className="px-3 py-2 text-left text-xs font-semibold text-tertiary">
                  {h}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {caseData.differential.map((dx) => (
              <tr key={dx.id} className="border-b border-border-secondary">
                <td className="px-3 py-2 font-semibold text-secondary">#{dx.rank}</td>
                <td className="px-3 py-2 text-foreground">{dx.diagnosisName}</td>
                <td className="px-3 py-2">
                  <MonoValue size="xs">{dx.icdCode}</MonoValue>
                </td>
                <td className="px-3 py-2">
                  <MonoValue size="sm">{formatConfidence(dx.confidence)}</MonoValue>
                </td>
                <td className="px-3 py-2 capitalize text-secondary">{dx.doctorDecision}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </section>

      {topDiagnosis && (
        <section className="mb-6">
          <h2 className="text-sm font-bold uppercase tracking-wide text-tertiary mb-2">
            {accepted ? 'Accepted Diagnosis' : 'Top Candidate Diagnosis'}
          </h2>
          <div className="rounded border border-border-secondary p-4">
            <p className="text-base font-semibold text-foreground">{topDiagnosis.diagnosisName}</p>
            <MonoValue size="sm" color="muted" className="mt-1">
              {topDiagnosis.icdCode}
            </MonoValue>
            <p className="text-sm text-secondary mt-2">
              AI Confidence: {formatConfidence(topDiagnosis.confidence)}
              {accepted && ' — Clinician accepted'}
            </p>
            {topDiagnosis.recommendedTests.length > 0 && (
              <p className="text-xs text-tertiary mt-2">
                Recommended tests: {topDiagnosis.recommendedTests.join(', ')}
              </p>
            )}
          </div>
        </section>
      )}

      {caseData.finalDiagnosis && (
        <section className="mb-6">
          <h2 className="text-sm font-bold uppercase tracking-wide text-tertiary mb-2">
            Final Diagnosis
          </h2>
          <p className="text-sm text-foreground">{caseData.finalDiagnosis}</p>
        </section>
      )}

      <footer className="mt-8 border-t border-border-secondary pt-4 text-xs text-tertiary flex flex-col sm:flex-row justify-between gap-2">
        <div>
          <p>This report is AI-assisted and must be reviewed by a qualified clinician.</p>
          <p>MediSync AI · ABDM Compliant · FHIR R4 · Confidence scores are probabilistic estimates.</p>
        </div>
        <div className="text-right">
          <p>Printed: {formatDate(new Date().toISOString(), 'dd MMM yyyy')}</p>
        </div>
      </footer>
    </PrintLayout>
  )
}
