'use client'

import { useQuery } from '@tanstack/react-query'
import { Phone } from 'lucide-react'
import { MonoValue } from '@/components/ui/MonoValue'
import { StatusBadge } from '@/components/ui/StatusBadge'
import { LoadingSkeleton } from '@/components/ui/LoadingSkeleton'
import { EmptyState } from '@/components/ui/EmptyState'
import { listVoiceSessions, type VoiceSession } from '@/lib/api/voice'
import { formatDate } from '@/lib/utils'

function statusVariant(status: string) {
  if (status === 'escalated') return 'danger' as const
  if (status === 'completed') return 'success' as const
  if (status === 'in_progress') return 'info' as const
  return 'muted' as const
}

export function VoiceCallLog() {
  const { data, isLoading, error } = useQuery({
    queryKey: ['voice-sessions', 'appointment_taker'],
    queryFn: () => listVoiceSessions({ persona: 'appointment_taker' }),
  })

  if (isLoading) return <LoadingSkeleton className="h-40" />
  if (error) {
    return (
      <EmptyState
        title="Could not load voice calls"
        description="Check that the backend is running and migration 010 is applied."
      />
    )
  }

  const sessions = data ?? []

  return (
    <div className="card overflow-hidden">
      <div className="border-b border-border-secondary px-4 py-3 flex items-center gap-2">
        <Phone className="h-4 w-4 text-tertiary" aria-hidden />
        <p className="text-sm font-medium text-foreground">Appointment line — recent calls</p>
      </div>
      {sessions.length === 0 ? (
        <div className="p-6">
          <EmptyState
            title="No phone sessions yet"
            description="Twilio Voice calls will appear here for front-desk visibility."
          />
        </div>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-border-secondary text-left text-xs uppercase tracking-widest text-tertiary">
                <th className="px-4 py-2 font-medium">Started</th>
                <th className="px-4 py-2 font-medium">Status</th>
                <th className="px-4 py-2 font-medium">Outcome</th>
                <th className="px-4 py-2 font-medium">Transcript</th>
              </tr>
            </thead>
            <tbody>
              {sessions.map((session: VoiceSession) => (
                <tr key={session.id} className="border-b border-border-secondary/60">
                  <td className="px-4 py-3">
                    <MonoValue size="xs">{formatDate(session.startedAt)}</MonoValue>
                  </td>
                  <td className="px-4 py-3">
                    <StatusBadge variant={statusVariant(session.status)} label={session.status} />
                  </td>
                  <td className="px-4 py-3 text-secondary">
                    {session.escalationReason ?? (session.caseId ? `Case ${session.caseId}` : 'Scheduling')}
                  </td>
                  <td className="px-4 py-3 text-secondary max-w-md truncate">
                    {session.transcript?.slice(-1)[0]?.text ?? '—'}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  )
}
