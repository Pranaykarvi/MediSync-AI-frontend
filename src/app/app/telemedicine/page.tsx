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
import { StatCard } from '@/components/ui/StatCard'
import { Panel, PanelHeader, PanelBody } from '@/components/ui/Panel'
import { MonoValue } from '@/components/ui/MonoValue'
import { StatusBadge } from '@/components/ui/StatusBadge'
import { LoadingSkeleton } from '@/components/ui/LoadingSkeleton'
import { EmptyState } from '@/components/ui/EmptyState'
import { useTelemedicineSessions } from '@/hooks/useTelemedicine'
import { useUsers } from '@/hooks/useUsers'
import { cn, formatDate, formatRelativeTime } from '@/lib/utils'
import type { TelemedicineSession } from '@/types/telemedicine'

function sessionStatusVariant(status: TelemedicineSession['status']) {
  if (status === 'active') return 'success' as const
  if (status === 'scheduled') return 'info' as const
  if (status === 'completed') return 'muted' as const
  return 'danger' as const
}

function initials(name: string) {
  return name.split(' ').map((n) => n[0]).join('').slice(0, 2).toUpperCase()
}

export default function TelemedicinePage() {
  const [specialtyFilter, setSpecialtyFilter] = useState('All')
  const { data: sessions, isLoading, isError } = useTelemedicineSessions()
  const { data: users } = useUsers()

  const upcoming = useMemo(
    () =>
      [...(sessions ?? [])]
        .filter((s) => s.status === 'scheduled' || s.status === 'active')
        .sort((a, b) => new Date(a.scheduledAt).getTime() - new Date(b.scheduledAt).getTime()),
    [sessions]
  )

  // Specialist directory = org members with a clinical specialty
  const specialists = useMemo(
    () =>
      (users ?? [])
        .filter((u) => u.specialty || u.role === 'specialist')
        .map((u) => ({
          id: u.id,
          name: u.name,
          specialty: u.specialty ?? 'General Medicine',
          available: u.isActive,
        })),
    [users]
  )

  const specialties = useMemo(
    () => ['All', ...Array.from(new Set(specialists.map((s) => s.specialty))).sort()],
    [specialists]
  )

  const activeCount = sessions?.filter((s) => s.status === 'active').length ?? 0
  const availableSpecialists = specialists.filter((s) => s.available).length
  const filteredSpecialists = specialists.filter(
    (s) => specialtyFilter === 'All' || s.specialty === specialtyFilter
  )

  if (isLoading) return <LoadingSkeleton variant="page" />

  return (
    <div className="page-layout">
      <PageHeader
        title="Telemedicine Hub"
        subtitle="Manage video sessions and specialist referrals"
      />

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <StatCard label="Upcoming Sessions" value={upcoming.length} icon={Calendar} variant="primary" />
        <StatCard label="Active Now" value={activeCount} icon={Video} variant="success" />
        <StatCard label="Specialists Available" value={availableSpecialists} icon={Stethoscope} />
      </div>

      {isError ? (
        <EmptyState
          icon={Video}
          title="Unable to load sessions"
          description="Check your connection and try again."
        />
      ) : (
        <div className="grid grid-cols-1 gap-6 xl:grid-cols-2">
          <Panel>
            <PanelHeader title="Upcoming Consultations" description={`${upcoming.length} scheduled or active`} />
            <PanelBody className="space-y-3">
              {upcoming.length === 0 ? (
                <EmptyState
                  icon={Calendar}
                  title="No upcoming sessions"
                  description="Scheduled and active consultations will appear here."
                />
              ) : (
                upcoming.map((session) => (
                  <article
                    key={session.id}
                    className="flex items-center gap-3.5 rounded-xl border border-border-subtle bg-bg-elevated p-4 transition-all hover:border-primary/25 hover:shadow-card"
                  >
                    <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-primary-muted text-sm font-bold text-primary">
                      {initials(session.patientName)}
                    </div>
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center gap-2">
                        <p className="truncate font-medium text-text-primary">{session.patientName}</p>
                        <StatusBadge label={session.status} variant={sessionStatusVariant(session.status)} size="sm" dot />
                      </div>
                      <div className="mt-1 flex items-center gap-1.5 text-xs text-text-secondary">
                        <Clock className="h-3 w-3 shrink-0 text-text-muted" />
                        <MonoValue size="xs">{formatDate(session.scheduledAt, 'MMM d · HH:mm')}</MonoValue>
                        <span className="truncate text-text-muted">
                          ({formatRelativeTime(session.scheduledAt)})
                        </span>
                      </div>
                      {session.specialistName ? (
                        <p className="mt-1 truncate text-xs text-text-muted">
                          Specialist: {session.specialistName}
                        </p>
                      ) : null}
                    </div>
                    <Link
                      href={`/app/telemedicine/${session.id}`}
                      className={cn(
                        'inline-flex h-9 shrink-0 items-center gap-1.5 rounded-lg px-3.5 text-xs font-semibold transition-colors duration-fast',
                        session.status === 'active'
                          ? 'bg-primary text-text-inverse hover:bg-primary-hover'
                          : 'border border-primary/30 text-primary hover:bg-primary-muted'
                      )}
                    >
                      <Video className="h-3.5 w-3.5" aria-hidden />
                      {session.status === 'active' ? 'Join Now' : 'Join'}
                    </Link>
                  </article>
                ))
              )}
            </PanelBody>
          </Panel>

          <Panel>
            <PanelHeader title="Specialist Directory" description="Request specialist opinions" />
            <PanelBody className="space-y-3">
              <div className="relative">
                <select
                  value={specialtyFilter}
                  onChange={(e) => setSpecialtyFilter(e.target.value)}
                  aria-label="Filter by specialty"
                  className="app-input appearance-none pr-9"
                >
                  {specialties.map((s) => (
                    <option key={s} value={s}>{s}</option>
                  ))}
                </select>
                <ChevronDown className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-text-muted" />
              </div>

              {filteredSpecialists.length === 0 ? (
                <EmptyState
                  icon={Stethoscope}
                  title="No specialists yet"
                  description="Invite specialists to your organization to enable referrals."
                />
              ) : (
                <div className="space-y-2">
                  {filteredSpecialists.map((sp) => (
                    <div
                      key={sp.id}
                      className="flex items-center gap-3 rounded-xl border border-border-subtle bg-bg-elevated p-4 transition-colors hover:border-border-strong"
                    >
                      <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-accent-muted text-sm font-bold text-accent">
                        {initials(sp.name)}
                      </div>
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center gap-2">
                          <p className="text-sm font-medium text-text-primary">{sp.name}</p>
                          <span className={`h-2 w-2 rounded-full ${sp.available ? 'bg-success' : 'bg-text-muted'}`} />
                        </div>
                        <p className="text-xs text-text-muted">{sp.specialty}</p>
                      </div>
                      <button
                        type="button"
                        disabled={!sp.available}
                        className="btn-secondary shrink-0 px-3 py-1.5 text-xs disabled:opacity-40"
                      >
                        {sp.available ? 'Request' : 'Away'}
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </PanelBody>
          </Panel>
        </div>
      )}
    </div>
  )
}
