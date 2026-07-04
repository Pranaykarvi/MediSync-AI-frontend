'use client'

import { use, useMemo } from 'react'
import Link from 'next/link'
import { Activity, ChevronLeft } from 'lucide-react'
import { PageHeader } from '@/components/layout/PageHeader'
import { VitalsGrid } from '@/components/clinical/vitals-grid'
import { VitalsTrendChart } from '@/components/charts/vitals-trend-chart'
import { LoadingSkeleton } from '@/components/ui/LoadingSkeleton'
import { EmptyState } from '@/components/ui/EmptyState'
import { MonoValue } from '@/components/ui/MonoValue'
import { usePatient } from '@/hooks/usePatients'
import { getCaseById, mockVitals } from '@/lib/mock/cases'
import { cn, formatDate } from '@/lib/utils'

export default function PatientVitalsPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params)
  const { data: patient, isLoading, isError } = usePatient(id)

  const vitalsHistory = useMemo(() => {
    const fromCases = mockVitals.filter((v) => v.patientId === id)
    if (fromCases.length > 0) return fromCases

    const activeCase = getCaseById('CASE-001')
    if (activeCase?.patientId === id) return activeCase.vitals

    return []
  }, [id])

  const latest = vitalsHistory[vitalsHistory.length - 1]

  const vitalsForGrid = latest
    ? {
        bp_systolic: latest.bpSystolic,
        bp_diastolic: latest.bpDiastolic,
        heartRate: latest.heartRate,
        respiratoryRate: latest.respiratoryRate,
        temperature: latest.temperatureCelsius,
        spo2: latest.spo2,
        weight: latest.weightKg,
        height: latest.heightCm,
        bmi: latest.bmi,
      }
    : undefined

  if (isLoading) {
    return (
      <div className="p-6">
        <LoadingSkeleton variant="chart" height={400} />
      </div>
    )
  }

  if (isError || !patient) {
    return (
      <div className="p-6">
        <EmptyState
          icon={Activity}
          title="Patient not found"
          description="Unable to load vitals for this patient."
        />
      </div>
    )
  }

  return (
    <div className="p-6 space-y-6">
      <PageHeader
        title="Vitals History"
        subtitle={`${patient.name} · ${patient.age}${patient.gender.charAt(0).toUpperCase()}`}
        actions={
          <Link
            href={`/app/patients/${id}`}
            className="inline-flex items-center gap-1.5 rounded-md border border-border-subtle bg-bg-elevated px-4 py-2 text-sm text-text-secondary hover:text-text-primary transition-colors duration-fast"
          >
            <ChevronLeft className="h-4 w-4" aria-hidden />
            Back to profile
          </Link>
        }
      />

      {vitalsForGrid && (
        <section>
          <h2 className="text-sm font-semibold text-text-secondary mb-3 uppercase tracking-wide">
            Latest Recorded Vitals
          </h2>
          <VitalsGrid vitals={vitalsForGrid} />
        </section>
      )}

      {vitalsHistory.length === 0 ? (
        <EmptyState
          icon={Activity}
          title="No vitals recorded"
          description="Vitals history will appear here once recorded for this patient."
        />
      ) : (
        <>
          <section className="card p-5">
            <h2 className="text-base font-semibold text-text-primary mb-4">
              Vitals Trend
            </h2>
            <VitalsTrendChart
              data={vitalsHistory}
              metrics={['heartRate', 'spo2', 'bpSystolic', 'temperatureCelsius']}
            />
          </section>

          <section className="card overflow-hidden">
            <div className="border-b border-border-subtle px-5 py-4">
              <h2 className="text-base font-semibold text-text-primary">Vitals History Table</h2>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-sm" aria-label="Vitals history">
                <thead>
                  <tr className="border-b border-border-subtle bg-bg-elevated">
                    {['Date', 'BP (Sys/Dia)', 'Heart Rate', 'RR', 'SpO₂', 'Temp', 'Recorded By'].map(
                      (h) => (
                        <th
                          key={h}
                          className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wider text-text-muted"
                        >
                          {h}
                        </th>
                      )
                    )}
                  </tr>
                </thead>
                <tbody className="divide-y divide-border-subtle">
                  {[...vitalsHistory].reverse().map((v) => (
                    <tr
                      key={v.id}
                      className="hover:bg-bg-elevated/50 transition-colors duration-fast"
                    >
                      <td className="px-4 py-3">
                        <MonoValue size="xs">{formatDate(v.recordedAt, 'dd MMM yyyy HH:mm')}</MonoValue>
                      </td>
                      <td className="px-4 py-3">
                        <MonoValue
                          size="sm"
                          className={cn(
                            v.bpSystolic > 140 || v.bpDiastolic > 90
                              ? 'text-danger'
                              : 'text-text-primary'
                          )}
                        >
                          {v.bpSystolic}/{v.bpDiastolic}
                        </MonoValue>
                        <span className="ml-1 text-xs text-text-muted">mmHg</span>
                      </td>
                      <td className="px-4 py-3">
                        <MonoValue size="sm">{v.heartRate}</MonoValue>
                        <span className="ml-1 text-xs text-text-muted">bpm</span>
                      </td>
                      <td className="px-4 py-3">
                        <MonoValue size="sm">{v.respiratoryRate}</MonoValue>
                      </td>
                      <td className="px-4 py-3">
                        <MonoValue
                          size="sm"
                          className={v.spo2 < 95 ? 'text-danger' : 'text-text-primary'}
                        >
                          {v.spo2}%
                        </MonoValue>
                      </td>
                      <td className="px-4 py-3">
                        <MonoValue
                          size="sm"
                          className={v.temperatureCelsius > 37.5 ? 'text-warning' : 'text-text-primary'}
                        >
                          {v.temperatureCelsius}°C
                        </MonoValue>
                      </td>
                      <td className="px-4 py-3 text-text-muted text-xs">{v.recordedBy}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>
        </>
      )}
    </div>
  )
}
