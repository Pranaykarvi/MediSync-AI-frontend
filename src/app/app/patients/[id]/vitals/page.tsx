'use client'

import { use } from 'react'
import Link from 'next/link'
import { Activity, ChevronLeft } from 'lucide-react'
import { PageHeader } from '@/components/layout/PageHeader'
import { VitalsGrid } from '@/components/clinical/vitals-grid'
import { VitalsTrendChart } from '@/components/charts/vitals-trend-chart'
import { LoadingSkeleton } from '@/components/ui/LoadingSkeleton'
import { EmptyState } from '@/components/ui/EmptyState'
import { MonoValue } from '@/components/ui/MonoValue'
import { usePatient, usePatientVitals } from '@/hooks/usePatients'
import { formatDate } from '@/lib/utils'

export default function PatientVitalsPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params)
  const { data: patient, isLoading: patientLoading, isError } = usePatient(id)
  const { data: vitalsData, isLoading: vitalsLoading } = usePatientVitals(id)

  const isLoading = patientLoading || vitalsLoading
  const vitalsHistory = vitalsData ?? []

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
            className="inline-flex items-center gap-1.5 rounded-md border border-border-secondary bg-surface-secondary px-4 py-2 text-sm text-secondary hover:text-foreground transition-colors duration-fast"
          >
            <ChevronLeft className="h-4 w-4" aria-hidden />
            Back to profile
          </Link>
        }
      />

      {vitalsForGrid && (
        <section>
          <h2 className="font-display text-sm font-semibold text-secondary mb-3 uppercase tracking-wide">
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
          <section className="card p-6">
            <h2 className="font-display text-base font-semibold text-foreground mb-4">
              Vitals Trend
            </h2>
            <VitalsTrendChart
              data={vitalsHistory}
              metrics={['heartRate', 'spo2', 'bpSystolic', 'temperatureCelsius']}
            />
          </section>

          <section className="card overflow-hidden">
            <div className="border-b border-border-secondary px-5 py-4">
              <h2 className="font-display text-base font-semibold text-foreground">Vitals History Table</h2>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-sm" aria-label="Vitals history">
                <thead>
                  <tr className="border-b border-border-secondary bg-surface-secondary">
                    {['Date', 'BP (Sys/Dia)', 'Heart Rate', 'RR', 'SpO₂', 'Temp', 'Recorded By'].map(
                      (h) => (
                        <th
                          key={h}
                          className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wider text-tertiary"
                        >
                          {h}
                        </th>
                      )
                    )}
                  </tr>
                </thead>
                <tbody className="divide-y divide-border-secondary">
                  {[...vitalsHistory].reverse().map((v) => (
                    <tr
                      key={v.id}
                      className="hover:bg-surface-secondary/50 transition-colors duration-fast"
                    >
                      <td className="px-4 py-3">
                        <MonoValue size="xs">{formatDate(v.recordedAt, 'dd MMM yyyy HH:mm')}</MonoValue>
                      </td>
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-2">
                          <MonoValue size="sm" className="text-foreground">
                            {v.bpSystolic}/{v.bpDiastolic}
                          </MonoValue>
                          <span className="text-xs text-tertiary">mmHg</span>
                          {(v.bpSystolic > 140 || v.bpDiastolic > 90) && (
                            <span className="inline-block h-2 w-2 rounded-full bg-danger" aria-label="Abnormal BP" />
                          )}
                        </div>
                      </td>
                      <td className="px-4 py-3">
                        <MonoValue size="sm">{v.heartRate}</MonoValue>
                        <span className="ml-1 text-xs text-tertiary">bpm</span>
                      </td>
                      <td className="px-4 py-3">
                        <MonoValue size="sm">{v.respiratoryRate}</MonoValue>
                      </td>
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-2">
                          <MonoValue size="sm" className="text-foreground">
                            {v.spo2}%
                          </MonoValue>
                          {v.spo2 < 95 && (
                            <span className="inline-block h-2 w-2 rounded-full bg-danger" aria-label="Low SpO2" />
                          )}
                        </div>
                      </td>
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-2">
                          <MonoValue size="sm" className="text-foreground">
                            {v.temperatureCelsius}°C
                          </MonoValue>
                          {v.temperatureCelsius > 37.5 && (
                            <span className="inline-block h-2 w-2 rounded-full bg-warning" aria-label="Elevated temperature" />
                          )}
                        </div>
                      </td>
                      <td className="px-4 py-3 text-tertiary text-xs">{v.recordedBy}</td>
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
