'use client'

import { use, useCallback, useEffect, useState } from 'react'
import Link from 'next/link'
import {
  ArrowLeft,
  Mic,
  MicOff,
  Monitor,
  PhoneOff,
  Video,
  VideoOff,
} from 'lucide-react'
import { toast } from 'sonner'
import { ConfidenceGauge } from '@/components/clinical/ConfidenceGauge'
import { MonoValue } from '@/components/ui/MonoValue'
import { StatusBadge } from '@/components/ui/StatusBadge'
import { LoadingSkeleton } from '@/components/ui/LoadingSkeleton'
import { EmptyState } from '@/components/ui/EmptyState'
import { useCase } from '@/hooks/useCases'
import { useTelemedicineSession } from '@/hooks/useTelemedicine'
import { updateSession } from '@/lib/api/telemedicine'
import { formatConfidence } from '@/lib/utils'
import type { DiagnosisCandidate } from '@/types/case'

function formatTime(seconds: number): string {
  const m = Math.floor(seconds / 60)
    .toString()
    .padStart(2, '0')
  const s = (seconds % 60).toString().padStart(2, '0')
  return `${m}:${s}`
}

export default function SessionPage({
  params,
}: {
  params: Promise<{ sessionId: string }>
}) {
  const { sessionId } = use(params)
  const { data: session, isLoading, isError } = useTelemedicineSession(sessionId)
  const { data: caseData, isLoading: caseLoading } = useCase(session?.caseId ?? '')

  const [micOn, setMicOn] = useState(true)
  const [camOn, setCamOn] = useState(true)
  const [screenShare, setScreenShare] = useState(false)
  const [elapsed, setElapsed] = useState(0)
  const [notes, setNotes] = useState('')
  const [ended, setEnded] = useState(false)

  useEffect(() => {
    if (ended) return
    const interval = setInterval(() => setElapsed((s) => s + 1), 1000)
    return () => clearInterval(interval)
  }, [ended])

  const handleEnd = useCallback(() => {
    setEnded(true)
    updateSession(sessionId, { status: 'completed', duration: elapsed })
      .then(() => toast.info('Call ended'))
      .catch(() => toast.error('Could not update session status'))
  }, [sessionId, elapsed])

  const handleSaveNotes = useCallback(() => {
    updateSession(sessionId, { notes })
      .then(() => toast.success('Session notes saved'))
      .catch(() => toast.error('Could not save session notes'))
  }, [sessionId, notes])

  if (isLoading) {
    return (
      <div className="fullbleed-workspace bg-background p-6">
        <LoadingSkeleton variant="page" />
      </div>
    )
  }

  if (isError || !session) {
    return (
      <div className="fullbleed-workspace flex items-center justify-center bg-background p-6">
        <EmptyState
          icon={Video}
          title="Session not found"
          description="This telemedicine session could not be loaded."
          action={{
            label: 'Back to Telemedicine',
            onClick: () => {
              window.location.href = '/app/telemedicine'
            },
          }}
        />
      </div>
    )
  }

  const topDiagnoses = caseData?.differential?.slice(0, 3) ?? []

  return (
    <div className="fullbleed-workspace flex flex-col bg-background">
      {/* Top bar */}
      <header className="flex h-16 shrink-0 items-center gap-4 border-b border-border-secondary bg-background/95 px-6">
        <Link
          href="/app/telemedicine"
          className="inline-flex items-center gap-1.5 text-sm text-tertiary hover:text-secondary"
        >
          <ArrowLeft className="h-4 w-4" />
          Back
        </Link>
        <div className="h-5 w-px bg-border-secondary" />
        <MonoValue className="text-secondary">{sessionId}</MonoValue>
        <div className="ml-auto flex items-center gap-2">
          <span
            className={`h-2 w-2 rounded-full ${ended ? 'bg-tertiary' : 'bg-success'}`}
            aria-hidden
          />
          <MonoValue className={ended ? 'text-tertiary' : 'text-success'}>
            {ended ? 'Ended' : `Connected · ${formatTime(elapsed)}`}
          </MonoValue>
        </div>
      </header>

      <div className="grid flex-1 overflow-hidden lg:grid-cols-[3fr_2fr]">
        {/* Video area */}
        <div className="flex flex-col bg-background">
          <div className="relative flex flex-1 flex-col items-center justify-center overflow-hidden">
            {ended ? (
              <div className="text-center">
                <p className="mb-2 text-lg font-medium text-secondary">Call Ended</p>
                <MonoValue className="text-tertiary">Duration: {formatTime(elapsed)}</MonoValue>
              </div>
            ) : (
              <>
                <div className="relative z-10 flex aspect-video w-full max-w-3xl flex-col items-center justify-center rounded-xl border border-border-secondary bg-background shadow-sm">
                  <div className="mb-4 flex gap-8">
                    {[
                      { name: session.patientName, role: 'Patient' },
                      { name: session.doctorName, role: 'Doctor (You)' },
                    ].map((p) => (
                      <div key={p.role} className="text-center">
                        <div className="mx-auto mb-2 flex h-20 w-20 items-center justify-center rounded-2xl border-2 border-primary/40 bg-surface-secondary text-xl font-bold text-primary">
                          {p.name.split(' ').map((n) => n[0]).join('').slice(0, 2)}
                        </div>
                        <p className="text-sm font-medium text-foreground">{p.name}</p>
                        <p className="text-xs text-tertiary">{p.role}</p>
                      </div>
                    ))}
                  </div>
                  <p className="text-xs text-tertiary">Secure telemedicine session · end-to-end encrypted</p>
                </div>

                {screenShare ? (
                  <div className="absolute left-4 top-4 flex items-center gap-2 rounded-md border border-warning/40 bg-background px-2.5 py-1.5 text-xs text-warning">
                    <Monitor className="h-3.5 w-3.5" />
                    Screen sharing
                  </div>
                ) : null}
              </>
            )}
          </div>

          <div className="flex h-20 shrink-0 items-center justify-center gap-4 border-t border-border-secondary bg-background/95 px-6">
            <ControlButton
              icon={micOn ? <Mic className="h-4 w-4" /> : <MicOff className="h-4 w-4" />}
              label={micOn ? 'Mute' : 'Unmute'}
              active={micOn}
              onClick={() => setMicOn(!micOn)}
            />
            <ControlButton
              icon={camOn ? <Video className="h-4 w-4" /> : <VideoOff className="h-4 w-4" />}
              label={camOn ? 'Stop Video' : 'Start Video'}
              active={camOn}
              onClick={() => setCamOn(!camOn)}
            />
            <ControlButton
              icon={<Monitor className="h-4 w-4" />}
              label="Share Screen"
              active={screenShare}
              onClick={() => setScreenShare(!screenShare)}
            />
            <ControlButton
              icon={<PhoneOff className="h-4 w-4" />}
              label="End Call"
              danger
              disabled={ended}
              onClick={handleEnd}
            />
          </div>
        </div>

        {/* Live case panel + notes */}
        <aside className="flex flex-col overflow-hidden border-l border-border-primary bg-background">
          <div className="border-b border-border-primary p-5">
            <div className="mb-3 flex items-center gap-3">
              <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-surface-secondary text-sm font-bold text-foreground">
                {session.patientName
                  .split(' ')
                  .map((n) => n[0])
                  .join('')
                  .slice(0, 2)}
              </div>
              <div>
                <p className="font-semibold text-foreground">{session.patientName}</p>
                <StatusBadge label={session.status} variant="info" size="sm" dot />
              </div>
            </div>
            {session.notes ? (
              <div className="rounded-md bg-surface-secondary p-3">
                <p className="mb-1 text-2xs uppercase tracking-wide text-tertiary">
                  Session context
                </p>
                <p className="text-sm leading-relaxed text-secondary">{session.notes}</p>
              </div>
            ) : null}
          </div>

          <div className="border-b border-border-primary p-5">
            <p className="mb-3 text-2xs uppercase tracking-wide text-tertiary">
              Live Case Panel
            </p>
            {caseLoading ? (
              <LoadingSkeleton variant="card" />
            ) : caseData ? (
              <div className="space-y-3">
                <p className="text-sm text-secondary">{caseData.chiefComplaint}</p>
                {topDiagnoses.length > 0 ? (
                  <div className="space-y-2">
                    {topDiagnoses.map((d: DiagnosisCandidate) => (
                      <div key={d.id} className="flex items-center gap-3">
                        <ConfidenceGauge value={d.confidence * 100} size="sm" />
                        <div className="min-w-0 flex-1">
                          <p className="truncate text-sm font-medium text-foreground">
                            {d.diagnosisName}
                          </p>
                          <MonoValue size="xs" className="text-tertiary">
                            {d.icdCode} · {formatConfidence(d.confidence)}
                          </MonoValue>
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <p className="text-sm text-tertiary">No differentials available yet.</p>
                )}
              </div>
            ) : (
              <p className="text-sm text-tertiary">Case data unavailable for this session.</p>
            )}
          </div>

          <div className="flex flex-1 flex-col overflow-hidden p-5">
            <p className="mb-2 text-2xs uppercase tracking-wide text-tertiary">Session Notes</p>
            <textarea
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="Type session notes here… (findings, plan, instructions)"
              className="app-textarea min-h-[120px] flex-1"
            />
            <button
              type="button"
              onClick={handleSaveNotes}
              className="btn-secondary mt-3 w-full"
            >
              Save Notes
            </button>
          </div>
        </aside>
      </div>
    </div>
  )
}

function ControlButton({
  icon,
  label,
  active = true,
  danger = false,
  onClick,
  disabled = false,
}: {
  icon: React.ReactNode
  label: string
  active?: boolean
  danger?: boolean
  onClick: () => void
  disabled?: boolean
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      title={label}
      className={`flex flex-col items-center gap-1 rounded-lg px-3 py-2 text-2xs transition-colors disabled:opacity-40 ${
        danger
          ? 'border border-danger bg-background text-danger'
          : active
            ? 'bg-surface-tertiary text-foreground'
            : 'bg-surface-secondary text-secondary'
      }`}
    >
      {icon}
      <span>{label}</span>
    </button>
  )
}
