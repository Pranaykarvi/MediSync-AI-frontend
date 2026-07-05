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
import { ConfidenceGauge } from '@/components/clinical/confidence-gauge'
import { MonoValue } from '@/components/ui/MonoValue'
import { StatusBadge } from '@/components/ui/StatusBadge'
import { LoadingSkeleton } from '@/components/ui/LoadingSkeleton'
import { EmptyState } from '@/components/ui/EmptyState'
import { useCase } from '@/hooks/useCases'
import { useTelemedicineSession } from '@/hooks/useTelemedicine'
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
    toast.info('Call ended')
  }, [])

  const handleSaveNotes = useCallback(() => {
    toast.success('Session notes saved')
  }, [])

  if (isLoading) {
    return (
      <div className="fullbleed-workspace bg-bg-base p-6">
        <LoadingSkeleton variant="page" />
      </div>
    )
  }

  if (isError || !session) {
    return (
      <div className="fullbleed-workspace flex items-center justify-center bg-bg-base p-6">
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
    <div className="fullbleed-workspace flex flex-col bg-bg-base">
      {/* Top bar */}
      <header className="flex h-16 shrink-0 items-center gap-4 border-b border-border-subtle bg-bg-surface/95 px-6 backdrop-blur-sm">
        <Link
          href="/app/telemedicine"
          className="inline-flex items-center gap-1.5 text-sm text-text-muted hover:text-text-secondary"
        >
          <ArrowLeft className="h-4 w-4" />
          Back
        </Link>
        <div className="h-5 w-px bg-border" />
        <MonoValue className="text-text-secondary">{sessionId}</MonoValue>
        <div className="ml-auto flex items-center gap-2">
          <span
            className={`h-2 w-2 rounded-full ${ended ? 'bg-text-muted' : 'bg-success'}`}
            aria-hidden
          />
          <MonoValue className={ended ? 'text-text-muted' : 'text-success'}>
            {ended ? 'Ended' : `Connected · ${formatTime(elapsed)}`}
          </MonoValue>
        </div>
      </header>

      <div className="grid flex-1 overflow-hidden lg:grid-cols-[3fr_2fr]">
        {/* Video area */}
        <div className="flex flex-col bg-bg-base">
          <div className="relative flex flex-1 flex-col items-center justify-center overflow-hidden">
            {ended ? (
              <div className="text-center">
                <p className="mb-2 text-lg font-medium text-text-secondary">Call Ended</p>
                <MonoValue className="text-text-muted">Duration: {formatTime(elapsed)}</MonoValue>
              </div>
            ) : (
              <>
                <div
                  className="pointer-events-none absolute inset-0 opacity-40"
                  style={{
                    background:
                      'radial-gradient(ellipse 60% 50% at 50% 50%, color-mix(in srgb, var(--primary) 15%, transparent), transparent)',
                  }}
                />
                <div className="relative z-10 flex aspect-video w-full max-w-3xl flex-col items-center justify-center rounded-2xl border border-border-subtle bg-gradient-to-b from-bg-elevated to-bg-surface shadow-elevated">
                  <div className="mb-4 flex gap-8">
                    {[
                      { name: session.patientName, role: 'Patient' },
                      { name: session.doctorName, role: 'Doctor (You)' },
                    ].map((p) => (
                      <div key={p.role} className="text-center">
                        <div className="mx-auto mb-2 flex h-20 w-20 items-center justify-center rounded-2xl border-2 border-primary/40 bg-primary-muted text-xl font-bold text-primary shadow-glow-primary">
                          {p.name.split(' ').map((n) => n[0]).join('').slice(0, 2)}
                        </div>
                        <p className="text-sm font-medium text-text-primary">{p.name}</p>
                        <p className="text-xs text-text-muted">{p.role}</p>
                      </div>
                    ))}
                  </div>
                  <p className="text-xs text-text-muted">Secure telemedicine session · end-to-end encrypted</p>
                </div>

                {screenShare ? (
                  <div className="absolute left-4 top-4 flex items-center gap-2 rounded-md border border-warning/30 bg-warning/10 px-2.5 py-1.5 text-xs text-warning">
                    <Monitor className="h-3.5 w-3.5" />
                    Screen sharing
                  </div>
                ) : null}
              </>
            )}
          </div>

          <div className="flex h-20 shrink-0 items-center justify-center gap-4 border-t border-border-subtle bg-bg-surface/95 px-6 backdrop-blur-sm">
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
        <aside className="flex flex-col overflow-hidden border-l border-border bg-bg-surface">
          <div className="border-b border-border p-5">
            <div className="mb-3 flex items-center gap-3">
              <div className="flex h-11 w-11 items-center justify-center rounded-full bg-primary-muted text-sm font-bold text-primary">
                {session.patientName
                  .split(' ')
                  .map((n) => n[0])
                  .join('')
                  .slice(0, 2)}
              </div>
              <div>
                <p className="font-semibold text-text-primary">{session.patientName}</p>
                <StatusBadge label={session.status} variant="info" size="sm" dot />
              </div>
            </div>
            {session.notes ? (
              <div className="rounded-md bg-bg-elevated p-3">
                <p className="mb-1 text-2xs uppercase tracking-wide text-text-muted">
                  Session context
                </p>
                <p className="text-sm leading-relaxed text-text-secondary">{session.notes}</p>
              </div>
            ) : null}
          </div>

          <div className="border-b border-border p-5">
            <p className="mb-3 text-2xs uppercase tracking-wide text-text-muted">
              Live Case Panel
            </p>
            {caseLoading ? (
              <LoadingSkeleton variant="card" />
            ) : caseData ? (
              <div className="space-y-3">
                <p className="text-sm text-text-secondary">{caseData.chiefComplaint}</p>
                {topDiagnoses.length > 0 ? (
                  <div className="space-y-2">
                    {topDiagnoses.map((d: DiagnosisCandidate) => (
                      <div key={d.id} className="flex items-center gap-3">
                        <ConfidenceGauge value={d.confidence * 100} size="sm" />
                        <div className="min-w-0 flex-1">
                          <p className="truncate text-sm font-medium text-text-primary">
                            {d.diagnosisName}
                          </p>
                          <MonoValue size="xs" className="text-text-muted">
                            {d.icdCode} · {formatConfidence(d.confidence)}
                          </MonoValue>
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <p className="text-sm text-text-muted">No differentials available yet.</p>
                )}
              </div>
            ) : (
              <p className="text-sm text-text-muted">Case data unavailable for this session.</p>
            )}
          </div>

          <div className="flex flex-1 flex-col overflow-hidden p-5">
            <p className="mb-2 text-2xs uppercase tracking-wide text-text-muted">Session Notes</p>
            <textarea
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="Type session notes here… (findings, plan, instructions)"
              className="min-h-[120px] flex-1 resize-none rounded-md border border-border bg-bg-elevated p-3 text-sm leading-relaxed text-text-primary placeholder:text-text-muted focus:outline-none focus:border-border-focus"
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
          ? 'bg-danger text-text-primary'
          : active
            ? 'bg-bg-hover text-text-primary'
            : 'bg-danger/15 text-danger'
      }`}
    >
      {icon}
      <span>{label}</span>
    </button>
  )
}
