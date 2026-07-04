'use client'

import { useMemo, useState } from 'react'
import Link from 'next/link'
import {
  Calendar,
  ChevronDown,
  Clock,
  Stethoscope,
  Video,
} from 'lucide-react'
import { PageHeader } from '@/components/layout/PageHeader'
import { MonoValue } from '@/components/ui/MonoValue'
import { StatusBadge } from '@/components/ui/StatusBadge'
import { LoadingSkeleton } from '@/components/ui/LoadingSkeleton'
import { EmptyState } from '@/components/ui/EmptyState'
import { useTelemedicineSessions } from '@/hooks/useTelemedicine'
import { formatDate, formatRelativeTime } from '@/lib/utils'
import type { TelemedicineSession } from '@/types/telemedicine'

const SPECIALISTS = [
  { id: 'SP-01', name: 'Dr. Arjun Sharma', specialty: 'Cardiology', available: true, experience: '14 yrs' },
  { id: 'SP-02', name: 'Dr. Kavita Nair', specialty: 'Neurology', available: true, experience: '11 yrs' },
  { id: 'SP-03', name: 'Dr. Rohit Verma', specialty: 'Endocrinology', available: false, experience: '9 yrs' },
  { id: 'SP-04', name: 'Dr. Sunita Iyer', specialty: 'Pulmonology', available: true, experience: '16 yrs' },
  { id: 'SP-05', name: 'Dr. Deepa Krishnan', specialty: 'Nephrology', available: false, experience: '8 yrs' },
  { id: 'SP-06', name: 'Dr. Vikram Patel', specialty: 'Orthopaedics', available: true, experience: '12 yrs' },
]

const SPECIALTIES = [
  'All',
  'Cardiology',
  'Neurology',
  'Endocrinology',
  'Pulmonology',
  'Nephrology',
  'Orthopaedics',
]

function sessionStatusVariant(status: TelemedicineSession['status']) {
  if (status === 'active') return 'success' as const
  if (status === 'scheduled') return 'info' as const
  if (status === 'completed') return 'muted' as const
  return 'danger' as const
}

function initials(name: string) {
  return name
    .split(' ')
    .map((n) => n[0])
    .join('')
    .slice(0, 2)
    .toUpperCase()
}

export default function TelemedicinePage() {
  const [specialtyFilter, setSpecialtyFilter] = useState('All')
  const { data: sessions, isLoading, isError } = useTelemedicineSessions()

  const upcoming = useMemo(
    () =>
      [...(sessions ?? [])]
        .filter((s) => s.status === 'scheduled' || s.status === 'active')
        .sort(
          (a, b) => new Date(a.scheduledAt).getTime() - new Date(b.scheduledAt).getTime()
        ),
    [sessions]
  )

  const filteredSpecialists = SPECIALISTS.filter(
    (s) => specialtyFilter === 'All' || s.specialty === specialtyFilter
  )

  if (isLoading) return <LoadingSkeleton variant="page" />

  return (
    <div className="space-y-6">
      <PageHeader
        title="Telemedicine Hub"
        subtitle="Manage video sessions and specialist referrals"
      />

      {isError ? (
        <EmptyState
          icon={Video}
          title="Unable to load sessions"
          description="Check your connection and try again."
        />
      ) : (
        <div className="grid grid-cols-1 gap-6 xl:grid-cols-2">
          {/* Upcoming consultations */}
          <section>
            <div className="mb-4 flex items-center gap-2">
              <Video className="h-4 w-4 text-text-muted" />
              <h2 className="text-base font-semibold text-text-primary">Upcoming Consultations</h2>
              <span className="ml-auto rounded-full border border-border bg-bg-elevated px-2 py-0.5 text-xs text-text-muted">
                {upcoming.length}
              </span>
            </div>

            {upcoming.length === 0 ? (
              <EmptyState
                icon={Calendar}
                title="No upcoming sessions"
                description="Scheduled and active consultations will appear here."
              />
            ) : (
              <div className="space-y-3">
                {upcoming.map((session) => (
                  <article
                    key={session.id}
                    className="rounded-xl border border-border bg-bg-surface p-4"
                  >
                    <div className="mb-3 flex items-center gap-3">
                      <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-primary-muted text-sm font-bold text-primary">
                        {initials(session.patientName)}
                      </div>
                      <div className="min-w-0 flex-1">
                        <p className="truncate font-medium text-text-primary">
                          {session.patientName}
                        </p>
                        <StatusBadge
                          label={session.status}
                          variant={sessionStatusVariant(session.status)}
                          size="sm"
                          dot
                        />
                      </div>
                    </div>

                    <div className="mb-3 flex items-center gap-2 text-sm text-text-secondary">
                      <Clock className="h-3.5 w-3.5 text-text-muted" />
                      <MonoValue>{formatDate(session.scheduledAt, 'MMM d · HH:mm')}</MonoValue>
                      <span className="text-text-muted">
                        ({formatRelativeTime(session.scheduledAt)})
                      </span>
                    </div>

                    {session.specialistName ? (
                      <p className="mb-3 text-xs text-text-muted">
                        Specialist: {session.specialistName}
                      </p>
                    ) : null}

                    <div className="flex gap-2">
                      <Link
                        href={`/app/telemedicine/${session.id}`}
                        className="inline-flex flex-1 btn-primary justify-center"
                      >
                        <Video className="h-3.5 w-3.5" />
                        Join
                      </Link>
                      <button
                        type="button"
                        className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-md border border-border bg-bg-elevated py-2 text-sm text-text-secondary hover:text-text-primary transition-colors"
                      >
                        <Calendar className="h-3.5 w-3.5" />
                        Reschedule
                      </button>
                    </div>
                  </article>
                ))}
              </div>
            )}
          </section>

          {/* Specialist directory */}
          <section>
            <div className="mb-4 flex items-center gap-2">
              <Stethoscope className="h-4 w-4 text-text-muted" />
              <h2 className="text-base font-semibold text-text-primary">Specialist Directory</h2>
              <span className="ml-auto rounded-full border border-border bg-bg-elevated px-2 py-0.5 text-xs text-text-muted">
                {filteredSpecialists.length}
              </span>
            </div>

            <div className="relative mb-3">
              <select
                value={specialtyFilter}
                onChange={(e) => setSpecialtyFilter(e.target.value)}
                aria-label="Filter by specialty"
                className="w-full appearance-none rounded-md border border-border bg-bg-surface py-2 pl-3 pr-9 text-sm text-text-primary focus:outline-none focus:border-border-focus"
              >
                {SPECIALTIES.map((s) => (
                  <option key={s} value={s}>
                    {s}
                  </option>
                ))}
              </select>
              <ChevronDown className="pointer-events-none absolute right-2.5 top-1/2 h-4 w-4 -translate-y-1/2 text-text-muted" />
            </div>

            <div className="space-y-2">
              {filteredSpecialists.map((sp) => (
                <div
                  key={sp.id}
                  className="flex items-center gap-3 rounded-xl border border-border bg-bg-surface p-4"
                >
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-accent-muted text-sm font-bold text-accent">
                    {initials(sp.name)}
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-2">
                      <p className="text-sm font-medium text-text-primary">{sp.name}</p>
                      <span
                        className={`h-2 w-2 rounded-full ${sp.available ? 'bg-success' : 'bg-text-muted'}`}
                        aria-hidden
                      />
                    </div>
                    <p className="text-xs text-text-muted">
                      {sp.specialty} · {sp.experience}
                    </p>
                  </div>
                  <button
                    type="button"
                    disabled={!sp.available}
                    className="shrink-0 rounded-md bg-primary-muted px-3 py-1.5 text-xs font-medium text-primary disabled:cursor-not-allowed disabled:opacity-40"
                  >
                    {sp.available ? 'Request Opinion' : 'Away'}
                  </button>
                </div>
              ))}
            </div>
          </section>
        </div>
      )}
    </div>
  )
}
