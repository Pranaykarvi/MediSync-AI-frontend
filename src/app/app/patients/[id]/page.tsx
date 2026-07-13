'use client'

import { use, useMemo, useState } from 'react'
import Link from 'next/link'
import { AlertTriangle, FileText, Phone } from 'lucide-react'
import { useQueries } from '@tanstack/react-query'
import { PageHeader } from '@/components/layout/PageHeader'
import { PatientHeader, HealthTimeline } from '@/components/patient'
import { PatientVaultPanel } from '@/components/patient/patient-vault-panel'
import { LabTrendSparkline } from '@/components/charts/lab-trend-sparkline'
import { LoadingSkeleton } from '@/components/ui/LoadingSkeleton'
import { EmptyState } from '@/components/ui/EmptyState'
import { StatusBadge } from '@/components/ui/StatusBadge'
import { MonoValue } from '@/components/ui/MonoValue'
import { DoctorLineModal } from '@/components/voice/doctor-line-modal'
import { usePatient } from '@/hooks/usePatients'
import { useCases } from '@/hooks/useCases'
import { useCurrentUser } from '@/hooks/useCurrentUser'
import { getCase } from '@/lib/api/cases'
import { formatDate, formatRelativeTime, formatConfidence } from '@/lib/utils'
import type { Case } from '@/types/case'

export default function PatientProfilePage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params)
  const { data: patient, isLoading: patientLoading, isError } = usePatient(id)
  const { data: allCases, isLoading: casesLoading } = useCases()
  const { data: currentUser } = useCurrentUser()
  const [patientLineOpen, setPatientLineOpen] = useState(false)

  const patientCases = useMemo(
    () => (allCases ?? []).filter((c) => c.patientId === id),
    [allCases, id]
  )

  const activeCases = useMemo(
    () =>
      patientCases.filter((c) => c.status === 'active' || c.status === 'critical'),
    [patientCases]
  )

  // Full case payloads (labs, vitals, differential) for trends + timeline
  const fullCaseQueries = useQueries({
    queries: patientCases.map((c) => ({
      queryKey: ['cases', c.id],
      queryFn: () => getCase(c.id),
    })),
  })
  const fullCases = useMemo(
    () => fullCaseQueries.map((q) => q.data).filter((c): c is Case => Boolean(c)),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [fullCaseQueries.map((q) => q.dataUpdatedAt).join(',')]
  )
  const fullCaseById = useMemo(
    () => new Map(fullCases.map((c) => [c.id, c])),
    [fullCases]
  )

  const labTrends = useMemo(() => {
    const plateletSeries: number[] = []
    const glucoseSeries: number[] = []

    fullCases.forEach((c) => {
      c.labResults.forEach((lab) => {
        if (lab.name.toLowerCase().includes('platelet')) plateletSeries.push(lab.value)
        if (lab.name.toLowerCase().includes('glucose')) glucoseSeries.push(lab.value)
      })
    })

    return [
      { label: 'Platelet count', unit: '/µL', data: plateletSeries, color: 'var(--agent-lab)' },
      { label: 'Blood glucose', unit: 'mg/dL', data: glucoseSeries, color: 'var(--warning)' },
    ].filter((s) => s.data.length > 0)
  }, [fullCases])

  const timelineEvents = useMemo(() => {
    type TimelineEvent = {
      id: string
      timestamp: string
      type: 'case_opened' | 'vitals' | 'lab' | 'diagnosis' | 'prescription' | 'note' | 'pipeline' | 'alert' | 'consult'
      title: string
      description?: string
      actor?: string
    }

    const events: TimelineEvent[] = []

    patientCases.forEach((c) => {
      const full = fullCaseById.get(c.id)
      events.push({
        id: `${c.id}-opened`,
        timestamp: formatRelativeTime(c.createdAt),
        type: 'case_opened',
        title: `Case opened — ${c.chiefComplaint}`,
        description: c.topDiagnosis
          ? `Top diagnosis: ${c.topDiagnosis} (${formatConfidence(c.topDiagnosisConfidence ?? 0)})`
          : undefined,
        actor: c.assignedDoctorName,
      })
      if (full?.pipelineStatus === 'complete') {
        events.push({
          id: `${c.id}-pipeline`,
          timestamp: formatRelativeTime(c.updatedAt),
          type: 'pipeline',
          title: 'AI pipeline complete',
          description: `${full.differential.length} differential diagnoses generated`,
          actor: 'MediSync AI',
        })
      }
      full?.vitals.slice(-1).forEach((v) => {
        events.push({
          id: v.id,
          timestamp: formatRelativeTime(v.recordedAt),
          type: 'vitals',
          title: 'Vitals recorded',
          description: `BP ${v.bpSystolic}/${v.bpDiastolic}, HR ${v.heartRate}, Temp ${v.temperatureCelsius}°C`,
          actor: v.recordedBy,
        })
      })
    })

    return events.slice(0, 12)
  }, [patientCases, fullCaseById])

  if (patientLoading || casesLoading) {
    return (
      <div>
        <LoadingSkeleton variant="page" />
      </div>
    )
  }

  if (isError || !patient) {
    return (
      <div>
        <EmptyState
          icon={FileText}
          title="Patient not found"
          description={`No patient record exists for ID ${id}.`}
          action={{
            label: 'Back to registry',
            onClick: () => {
              window.location.href = '/app/patients'
            },
          }}
        />
      </div>
    )
  }

  const location = `${patient.location.district}, ${patient.location.state} · ${patient.location.tier}`

  return (
    <div className="space-y-6">
      <PageHeader
        title={patient.name}
        subtitle="Longitudinal clinical record"
        actions={
          <div className="flex items-center gap-2">
            {currentUser?.role === 'doctor' && (
              <button type="button" onClick={() => setPatientLineOpen(true)} className="btn-secondary">
                <Phone className="h-4 w-4" />
                Patient Line
              </button>
            )}
            <Link href={`/app/patients/${id}/vitals`} className="btn-secondary">
              View vitals history
            </Link>
          </div>
        }
      />

      <PatientHeader
        name={patient.name}
        id={patient.abhaId ?? patient.id}
        age={patient.age}
        gender={patient.gender}
        bloodGroup={patient.bloodGroup}
        location={location}
        contact={patient.contact}
        triageLevel={activeCases[0]?.triageLevel}
        caseId={activeCases[0]?.id}
        department={activeCases[0]?.department}
        pipelineStatus={activeCases[0]?.pipelineStatus}
      />

      {patient.allergies.length > 0 && (
        <div className="flex flex-wrap items-center gap-2 rounded-lg border border-danger/40 bg-background px-4 py-3">
          <AlertTriangle className="h-4 w-4 text-danger shrink-0" aria-hidden />
          <span className="text-sm text-danger">
            <span className="font-semibold">Allergies:</span> {patient.allergies.join(', ')}
          </span>
        </div>
      )}

      <section>
        <h2 className="font-display text-base font-semibold text-foreground mb-4">Active Cases</h2>
        {activeCases.length === 0 ? (
          <EmptyState
            title="No active cases"
            description="This patient has no open or critical cases."
          />
        ) : (
          <div className="space-y-3">
            {activeCases.map((c) => (
              <Link
                key={c.id}
                href={`/app/cases/${c.id}`}
                className="card block p-4 hover:border-foreground/30 transition-colors duration-fast"
              >
                <div className="flex flex-wrap items-start justify-between gap-2">
                  <div>
                    <MonoValue size="xs" className="text-tertiary">
                      {c.id}
                    </MonoValue>
                    <p className="text-sm font-medium text-foreground mt-0.5">
                      {c.chiefComplaint}
                    </p>
                    <p className="text-xs text-tertiary mt-1">
                      {c.department} · {c.assignedDoctorName}
                    </p>
                  </div>
                  <div className="flex items-center gap-2">
                    <StatusBadge
                      label={c.status}
                      variant={c.status === 'critical' ? 'danger' : 'info'}
                      dot
                      size="sm"
                    />
                    {c.topDiagnosis && (
                      <MonoValue size="xs" className="text-secondary">
                        {c.topDiagnosis} · {formatConfidence(c.topDiagnosisConfidence ?? 0)}
                      </MonoValue>
                    )}
                  </div>
                </div>
              </Link>
            ))}
          </div>
        )}
      </section>

      {labTrends.length > 0 && (
        <section>
          <h2 className="font-display text-base font-semibold text-foreground mb-4">Lab Trends</h2>
          <div className="grid sm:grid-cols-2 gap-4">
            {labTrends.map((series) => (
              <div key={series.label} className="card p-6">
                <div className="flex items-center justify-between gap-3">
                  <div>
                    <p className="text-sm font-medium text-foreground">{series.label}</p>
                    <MonoValue size="lg" className="font-semibold text-foreground mt-1">
                      {series.data[series.data.length - 1]?.toLocaleString('en-IN')}
                      <span className="text-xs text-tertiary ml-1">{series.unit}</span>
                    </MonoValue>
                  </div>
                  <LabTrendSparkline
                    data={series.data}
                    color={series.color}
                    label={`${series.label} trend`}
                  />
                </div>
              </div>
            ))}
          </div>
        </section>
      )}

      <section>
        <h2 className="font-display text-base font-semibold text-foreground mb-4">Vault</h2>
        <div className="card p-6">
          <PatientVaultPanel patientId={id} />
        </div>
      </section>

      <section>
        <h2 className="font-display text-base font-semibold text-foreground mb-4">Health Timeline</h2>
        {timelineEvents.length === 0 ? (
          <p className="text-sm text-tertiary">No clinical events recorded yet.</p>
        ) : (
          <div className="card p-6">
            <HealthTimeline events={timelineEvents} />
          </div>
        )}
      </section>

      <section>
        <h2 className="font-display text-base font-semibold text-foreground mb-4">Case History</h2>
        {patientCases.length === 0 ? (
          <p className="text-sm text-tertiary">No cases on record.</p>
        ) : (
          <div className="card overflow-hidden">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-border-secondary bg-surface-secondary">
                  {['Case ID', 'Complaint', 'Status', 'Updated', ''].map((h) => (
                    <th
                      key={h}
                      className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wider text-tertiary"
                    >
                      {h}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-border-secondary">
                {patientCases.map((c) => (
                  <tr key={c.id} className="hover:bg-surface-secondary/50 transition-colors duration-fast">
                    <td className="px-4 py-3">
                      <MonoValue size="xs" className="text-tertiary">
                        {c.id}
                      </MonoValue>
                    </td>
                    <td className="px-4 py-3 text-foreground">{c.chiefComplaint}</td>
                    <td className="px-4 py-3">
                      <StatusBadge label={c.status} variant="muted" size="sm" />
                    </td>
                    <td className="px-4 py-3">
                      <MonoValue size="xs" className="text-tertiary">
                        {formatDate(c.updatedAt)}
                      </MonoValue>
                    </td>
                    <td className="px-4 py-3">
                      <Link
                        href={`/app/cases/${c.id}`}
                        className="text-xs text-foreground hover:underline"
                      >
                        View
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>

      {patientLineOpen && patient && (
        <DoctorLineModal
          patientId={id}
          patientName={patient.name}
          onClose={() => setPatientLineOpen(false)}
        />
      )}
    </div>
  )
}
