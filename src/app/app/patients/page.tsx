'use client'

import { useState } from 'react'
import { Search, Users } from 'lucide-react'
import { PageHeader } from '@/components/layout/PageHeader'
import { MonoValue } from '@/components/ui/MonoValue'
import { PatientCard } from '@/components/patient/patient-card'
import { LoadingSkeleton } from '@/components/ui/LoadingSkeleton'
import { EmptyState } from '@/components/ui/EmptyState'
import { usePatients } from '@/hooks/usePatients'

export default function PatientsPage() {
  const [search, setSearch] = useState('')
  const { data: patients, isLoading, isError } = usePatients(search || undefined)

  return (
    <div className="page-layout">
      <PageHeader
        eyebrow="Registry"
        title="Patient Registry"
        subtitle="Search and manage all registered patients in your facility."
      />

      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="relative w-full max-w-lg">
          <Search
            className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-tertiary"
            aria-hidden
          />
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by name, ABHA ID, or patient ID..."
            aria-label="Search patients"
            className="app-input pl-10"
          />
        </div>
        {!isLoading && !isError && patients && patients.length > 0 && (
          <p className="shrink-0 text-sm text-tertiary">
            Showing{' '}
            <MonoValue size="xs" className="text-secondary">{patients.length}</MonoValue> patient
            {patients.length !== 1 ? 's' : ''}
            {search ? ` matching "${search}"` : ''}
          </p>
        )}
      </div>

      {isLoading && <LoadingSkeleton variant="card" />}

      {!isLoading && isError && (
        <EmptyState
          icon={Users}
          title="Unable to load patients"
          description="Something went wrong fetching the patient registry. Please try again."
        />
      )}

      {!isLoading && !isError && patients?.length === 0 && (
        <EmptyState
          icon={Users}
          title="No patients found"
          description={
            search
              ? 'No patients match your search. Try a different name or ID.'
              : 'No patients are registered yet.'
          }
        />
      )}

      {!isLoading && !isError && patients && patients.length > 0 && (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 2xl:grid-cols-4">
          {patients.map((patient) => (
            <PatientCard
              key={patient.id}
              patient={patient}
              href={`/app/patients/${patient.id}`}
            />
          ))}
        </div>
      )}
    </div>
  )
}
