'use client'

/*
 * VoiceCallPanel — the in-app surface for an authenticated Ultravox voice call.
 * Persona-generic: Doctor Line, Scribe, Aarogya intake, or Setu. When a caseId
 * is supplied for a clinician persona it prefetches the patient context (the
 * same picture the backend injects into the agent's system prompt) and renders
 * it beside the live transcript.
 *
 * Dark-only, per the MediSync design system — uses semantic tokens, never white.
 */

import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import {
  Phone,
  PhoneOff,
  Mic,
  MicOff,
  User,
  AlertTriangle,
  FileText,
  Loader2,
} from 'lucide-react'
import { createVoiceSession, getVoicePreflight, type VoicePreflight } from '@/lib/api/voice'
import { useUltravoxCall } from '@/hooks/useUltravoxCall'

export type VoicePersona =
  | 'doctor_line'
  | 'doctor_dictation'
  | 'patient_intake'
  | 'appointment_taker'

interface VoiceCallPanelProps {
  agentPersona: VoicePersona
  caseId?: string
  patientId?: string
  onEnd?: () => void
}

interface AgentConfig {
  name: string
  description: string
  accent: string
  avatar: string
  greeting: string
}

const AGENT_CONFIG: Record<VoicePersona, AgentConfig> = {
  doctor_line: {
    name: 'Doctor Line',
    description: 'Physician Advisory Agent',
    accent: '#3B82F6',
    avatar: 'DL',
    greeting: 'Connecting to Doctor Line…',
  },
  doctor_dictation: {
    name: 'MediSync Scribe',
    description: 'Clinical Dictation Agent',
    accent: '#8B5CF6',
    avatar: 'SC',
    greeting: 'Starting Scribe session…',
  },
  patient_intake: {
    name: 'Aarogya',
    description: 'Patient Intake Agent',
    accent: '#10B981',
    avatar: 'AA',
    greeting: 'Starting Aarogya session…',
  },
  appointment_taker: {
    name: 'Setu',
    description: 'Appointment Agent',
    accent: '#F59E0B',
    avatar: 'SE',
    greeting: 'Connecting to Setu…',
  },
}

const CONTEXT_PERSONAS: VoicePersona[] = ['doctor_line', 'doctor_dictation']

type Phase = 'connecting' | 'active' | 'ended' | 'error'

function triageColor(triage: string | undefined): string {
  switch (triage) {
    case 'red':
      return '#DC2626'
    case 'orange':
      return '#F97316'
    case 'yellow':
      return '#CA8A04'
    default:
      return '#16A34A'
  }
}

function scoreTint(interpretation: string): string {
  const t = interpretation.toLowerCase()
  if (t.includes('high') || t.includes('severe') || t.includes('critical')) return '#F87171'
  if (t.includes('moderate')) return '#FBBF24'
  return '#34D399'
}

function priorityBadge(priority: string): { bg: string; color: string } {
  switch (priority.toLowerCase()) {
    case 'stat':
      return { bg: '#DC262622', color: '#F87171' }
    case 'urgent':
      return { bg: '#CA8A0422', color: '#FBBF24' }
    default:
      return { bg: 'var(--surface-tertiary, #1f2937)', color: 'var(--text-secondary, #9ca3af)' }
  }
}

function formatDuration(seconds: number): string {
  const m = Math.floor(seconds / 60)
    .toString()
    .padStart(2, '0')
  const s = (seconds % 60).toString().padStart(2, '0')
  return `${m}:${s}`
}

export function VoiceCallPanel({ agentPersona, caseId, patientId, onEnd }: VoiceCallPanelProps) {
  const agent = AGENT_CONFIG[agentPersona]
  const { status: uvStatus, transcripts, muted, join, leave, toggleMute } = useUltravoxCall()

  const [phase, setPhase] = useState<Phase>('connecting')
  const [preflight, setPreflight] = useState<VoicePreflight | null>(null)
  const [duration, setDuration] = useState(0)
  const [error, setError] = useState<string | null>(null)

  const startedRef = useRef(false)
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null)
  const transcriptEndRef = useRef<HTMLDivElement>(null)

  const startCall = useCallback(async () => {
    setError(null)
    setPhase('connecting')
    try {
      const session = await createVoiceSession({
        persona: agentPersona,
        caseId: caseId ?? undefined,
        patientId: patientId ?? undefined,
      })
      const joinUrl = session.metadata?.ultravoxJoinUrl
      if (!joinUrl) throw new Error('Voice provider did not return a join URL')
      await join(joinUrl)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to start voice session')
      setPhase('error')
    }
  }, [agentPersona, caseId, patientId, join])

  // Prefetch context (best-effort) then start the call. Runs once on mount.
  useEffect(() => {
    let cancelled = false
    async function boot() {
      if (caseId && CONTEXT_PERSONAS.includes(agentPersona)) {
        try {
          const data = await getVoicePreflight(caseId)
          if (!cancelled) setPreflight(data)
        } catch {
          // Non-fatal — the call proceeds without the context panel.
        }
      }
      if (!cancelled) await startCall()
    }
    void boot()
    return () => {
      cancelled = true
    }
    // startCall is stable for a given set of props; boot must run once.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  // Map the Ultravox status onto our coarse call phase + drive the timer.
  useEffect(() => {
    if (uvStatus === 'connecting') return
    if (uvStatus === 'disconnected') {
      if (startedRef.current) setPhase('ended')
      return
    }
    // idle / listening / thinking / speaking → the call is live
    if (!startedRef.current) {
      startedRef.current = true
      setPhase('active')
      timerRef.current = setInterval(() => setDuration((d) => d + 1), 1000)
    }
  }, [uvStatus])

  useEffect(() => {
    return () => {
      if (timerRef.current) clearInterval(timerRef.current)
    }
  }, [])

  useEffect(() => {
    transcriptEndRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [transcripts])

  // Lightweight polling: refresh scores/labs during a live case-scoped call.
  useEffect(() => {
    if (phase !== 'active' || !caseId || !CONTEXT_PERSONAS.includes(agentPersona)) return
    let cancelled = false
    const id = setInterval(() => {
      void getVoicePreflight(caseId)
        .then((data) => {
          if (!cancelled) setPreflight(data)
        })
        .catch(() => {
          // Non-fatal — keep the last good context.
        })
    }, 15000)
    return () => {
      cancelled = true
      clearInterval(id)
    }
  }, [phase, caseId, agentPersona])

  const handleEnd = useCallback(async () => {
    if (timerRef.current) clearInterval(timerRef.current)
    await leave()
    setPhase('ended')
    onEnd?.()
  }, [leave, onEnd])

  const finalTranscript = useMemo(
    () => transcripts.filter((t) => t.isFinal),
    [transcripts]
  )
  const interim = useMemo(
    () => transcripts.filter((t) => !t.isFinal).at(-1)?.text ?? '',
    [transcripts]
  )
  const criticalAlerts = useMemo(
    () => (preflight?.alerts ?? []).filter((a) => a.severity === 'critical'),
    [preflight]
  )

  const isScribe = agentPersona === 'doctor_dictation'
  const dictationText = useMemo(
    () =>
      finalTranscript
        .filter((t) => t.speaker !== 'agent')
        .map((t) => t.text)
        .join('\n'),
    [finalTranscript]
  )

  const hasContext = Boolean(preflight)

  return (
    <div className="flex h-full flex-col overflow-hidden rounded-2xl border border-border-primary bg-background shadow-2xl">
      {/* Header */}
      <div
        className="flex items-center justify-between px-5 py-4"
        style={{ background: `${agent.accent}1A`, borderBottom: '1px solid var(--border-secondary, #1f2937)' }}
      >
        <div className="flex items-center gap-3">
          <div
            className="flex h-11 w-11 items-center justify-center rounded-xl text-sm font-bold text-white"
            style={{ background: agent.accent }}
          >
            {agent.avatar}
          </div>
          <div>
            <p className="font-semibold text-foreground">{agent.name}</p>
            <p className="text-xs text-tertiary">{agent.description}</p>
          </div>
        </div>

        <div className="flex items-center gap-3">
          {CONTEXT_PERSONAS.includes(agentPersona) &&
            (preflight?.case?.triage ? (
              <span
                className="inline-flex items-center rounded-full px-2 py-0.5 text-xs font-semibold"
                style={{
                  background: `${triageColor(preflight.case.triage)}22`,
                  color: triageColor(preflight.case.triage),
                }}
              >
                {preflight.case.triage.toUpperCase()} TRIAGE
              </span>
            ) : (
              <span className="inline-flex items-center rounded-full border border-border-secondary px-2 py-0.5 text-xs font-semibold text-tertiary">
                TRIAGE —
              </span>
            ))}
          {phase === 'active' && (
            <div className="flex items-center gap-2">
              <span className="h-2 w-2 animate-pulse rounded-full bg-green-400" />
              <span className="font-mono text-sm text-secondary">{formatDuration(duration)}</span>
            </div>
          )}
          {phase === 'connecting' && (
            <div className="flex items-center gap-2 text-tertiary">
              <Loader2 className="h-4 w-4 animate-spin" />
              <span className="text-xs">Connecting…</span>
            </div>
          )}
        </div>
      </div>

      {/* Critical alerts */}
      {criticalAlerts.length > 0 && (
        <div className="flex items-center gap-2 border-b border-red-500/30 bg-red-500/10 px-4 py-2.5">
          <AlertTriangle className="h-4 w-4 flex-shrink-0 text-red-400" />
          <div className="flex flex-wrap gap-3">
            {criticalAlerts.map((a, i) => (
              <span key={i} className="text-xs font-semibold text-red-300">
                {a.message}
              </span>
            ))}
          </div>
        </div>
      )}

      <div className="flex flex-1 overflow-hidden">
        {/* Left: transcript + controls */}
        <div className="flex flex-1 flex-col overflow-hidden">
          <div className="flex-1 space-y-3 overflow-y-auto p-4">
            {phase === 'connecting' && (
              <div className="flex h-full items-center justify-center">
                <div className="text-center">
                  <div
                    className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-full text-xl font-bold text-white"
                    style={{ background: agent.accent }}
                  >
                    {agent.avatar}
                  </div>
                  <p className="text-sm font-medium text-foreground">{agent.greeting}</p>
                  {hasContext && (
                    <p className="mt-1 text-xs text-tertiary">Loaded patient context</p>
                  )}
                </div>
              </div>
            )}

            {phase === 'error' && (
              <div className="flex h-full items-center justify-center">
                <div className="text-center">
                  <Phone className="mx-auto mb-3 h-10 w-10 text-red-400" />
                  <p className="mb-1 text-sm font-medium text-foreground">Connection failed</p>
                  <p className="text-xs text-tertiary">{error}</p>
                  <button
                    type="button"
                    onClick={() => {
                      startedRef.current = false
                      void startCall()
                    }}
                    className="mt-4 rounded-lg px-4 py-2 text-xs font-semibold text-white"
                    style={{ background: agent.accent }}
                  >
                    Retry
                  </button>
                </div>
              </div>
            )}

            {phase === 'ended' && finalTranscript.length === 0 && (
              <div className="flex h-full items-center justify-center">
                <div className="text-center">
                  <PhoneOff className="mx-auto mb-3 h-10 w-10 text-tertiary" />
                  <p className="text-sm text-secondary">Call ended</p>
                </div>
              </div>
            )}

            {isScribe
              ? (phase === 'active' || finalTranscript.length > 0) && (
                  <div className="rounded-xl border border-border-secondary bg-surface-secondary p-4">
                    <div className="mb-3 flex items-center gap-2 border-b border-border-secondary pb-2">
                      <FileText className="h-4 w-4" style={{ color: agent.accent }} />
                      <p className="text-sm font-semibold text-foreground">
                        Clinical Note (drafting…)
                      </p>
                    </div>
                    {dictationText ? (
                      <p className="whitespace-pre-wrap font-mono text-sm leading-relaxed text-foreground">
                        {dictationText}
                        {interim && <span className="text-tertiary"> {interim}</span>}
                      </p>
                    ) : (
                      <p className="text-sm italic text-tertiary">
                        {interim || 'Listening for dictation…'}
                      </p>
                    )}
                    <p className="mt-3 border-t border-border-secondary pt-2 text-xs text-tertiary">
                      This dictation will be structured into a SOAP note on finalize.
                    </p>
                  </div>
                )
              : (
                <>
                  {finalTranscript.map((t, i) => {
                    const isAgent = t.speaker === 'agent'
                    return (
                      <div
                        key={i}
                        className={`flex gap-2 ${isAgent ? 'flex-row' : 'flex-row-reverse'}`}
                      >
                        <div
                          className="flex h-7 w-7 flex-shrink-0 items-center justify-center rounded-full text-xs font-bold text-white"
                          style={{ background: isAgent ? agent.accent : '#6B7280' }}
                        >
                          {isAgent ? agent.avatar : 'You'}
                        </div>
                        <div
                          className={`max-w-[75%] rounded-2xl px-3.5 py-2.5 text-sm ${
                            isAgent
                              ? 'bg-surface-secondary text-foreground'
                              : 'text-white'
                          }`}
                          style={isAgent ? undefined : { background: agent.accent }}
                        >
                          {t.text}
                        </div>
                      </div>
                    )
                  })}
                  {interim && (
                    <p className="px-2 text-center text-sm italic text-tertiary">{interim}</p>
                  )}
                </>
              )}
            <div ref={transcriptEndRef} />
          </div>

          {/* Controls */}
          <div className="flex items-center justify-center gap-4 border-t border-border-secondary p-4">
            <button
              type="button"
              onClick={toggleMute}
              disabled={phase !== 'active'}
              aria-label={muted ? 'Unmute' : 'Mute'}
              className="flex h-12 w-12 items-center justify-center rounded-full border border-border-secondary bg-surface-secondary transition-colors hover:bg-surface-tertiary disabled:opacity-40"
            >
              {muted ? (
                <MicOff className="h-5 w-5 text-red-400" />
              ) : (
                <Mic className="h-5 w-5 text-secondary" />
              )}
            </button>

            <button
              type="button"
              onClick={() => void handleEnd()}
              disabled={phase === 'ended'}
              aria-label="End call"
              className="flex h-14 w-14 items-center justify-center rounded-full bg-red-500 transition-colors hover:bg-red-600 disabled:opacity-40"
            >
              <PhoneOff className="h-5 w-5 text-white" />
            </button>

            <div className="h-12 w-12" aria-hidden />
          </div>
        </div>

        {/* Right: patient context */}
        {preflight && (
          <div className="w-64 flex-shrink-0 overflow-y-auto border-l border-border-secondary">
            {/* Identity */}
            <div className="border-b border-border-secondary p-4">
              <div className="mb-2 flex items-center gap-2">
                <User className="h-3.5 w-3.5 text-tertiary" />
                <span className="text-xs font-semibold uppercase tracking-wider text-tertiary">
                  Patient
                </span>
              </div>
              <p className="text-sm font-semibold text-foreground">{preflight.patient.name}</p>
              <p className="mt-0.5 text-xs text-secondary">
                {[
                  preflight.patient.age != null ? `${preflight.patient.age}` : null,
                  preflight.patient.sex,
                  preflight.case.department,
                ]
                  .filter(Boolean)
                  .join(' · ')}
              </p>
              <p className="mt-2 text-xs font-medium text-secondary">
                {preflight.case.chiefComplaint}
              </p>
              {preflight.case.triage && (
                <div
                  className="mt-2 inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-xs font-semibold"
                  style={{
                    background: `${triageColor(preflight.case.triage)}22`,
                    color: triageColor(preflight.case.triage),
                  }}
                >
                  {preflight.case.triage.toUpperCase()} TRIAGE
                </div>
              )}
            </div>

            {/* Differential */}
            {preflight.differential.length > 0 && (
              <div className="border-b border-border-secondary p-4">
                <p className="mb-2 text-xs font-semibold uppercase tracking-wider text-tertiary">
                  Differential
                </p>
                <div className="space-y-2">
                  {preflight.differential.map((d, i) => {
                    const pct = Math.round(d.confidence * 100)
                    return (
                      <div key={i} className="flex items-center gap-2">
                        <span className="w-4 text-xs font-bold" style={{ color: agent.accent }}>
                          {i + 1}
                        </span>
                        <div className="min-w-0 flex-1">
                          <p className="truncate text-xs font-medium text-foreground">{d.name}</p>
                          <div className="mt-1 h-1 rounded-full bg-surface-tertiary">
                            <div
                              className="h-full rounded-full"
                              style={{ width: `${pct}%`, background: agent.accent }}
                            />
                          </div>
                        </div>
                        <span
                          className="w-8 text-right font-mono text-xs font-bold"
                          style={{ color: agent.accent }}
                        >
                          {pct}%
                        </span>
                      </div>
                    )
                  })}
                </div>
              </div>
            )}

            {/* Clinical scores */}
            {preflight.clinicalScores.length > 0 && (
              <div className="border-b border-border-secondary p-4">
                <p className="mb-2 text-xs font-semibold uppercase tracking-wider text-tertiary">
                  Clinical Scores
                </p>
                <div className="space-y-2.5">
                  {preflight.clinicalScores.map((s, i) => {
                    const tint = scoreTint(s.interpretation)
                    return (
                      <div key={i}>
                        <div className="flex items-baseline justify-between gap-2">
                          <span className="text-xs font-bold text-foreground">{s.scoreType}</span>
                          <span
                            className="font-mono text-xs font-bold"
                            style={{ color: tint }}
                          >
                            {s.scoreValue}
                          </span>
                        </div>
                        <p className="mt-0.5 text-xs text-secondary" style={{ color: tint }}>
                          {s.interpretation}
                        </p>
                      </div>
                    )
                  })}
                </div>
              </div>
            )}

            {/* Lab orders */}
            {preflight.labOrders.length > 0 && (
              <div className="border-b border-border-secondary p-4">
                <p className="mb-2 text-xs font-semibold uppercase tracking-wider text-tertiary">
                  Labs Ordered
                </p>
                <div className="space-y-2.5">
                  {preflight.labOrders.map((lab, i) => {
                    const badge = priorityBadge(lab.priority)
                    return (
                      <div key={i}>
                        <div className="flex items-start justify-between gap-2">
                          <p className="min-w-0 flex-1 text-xs font-medium text-foreground">
                            {lab.tests.join(', ')}
                          </p>
                          <span
                            className="flex-shrink-0 rounded-full px-1.5 py-0.5 text-[10px] font-semibold uppercase tracking-wide"
                            style={{ background: badge.bg, color: badge.color }}
                          >
                            {lab.priority}
                          </span>
                        </div>
                        <p className="mt-0.5 text-xs text-tertiary">{lab.status}</p>
                      </div>
                    )
                  })}
                </div>
              </div>
            )}

            {/* Recent events */}
            {preflight.recentEvents.length > 0 && (
              <div className="p-4">
                <p className="mb-2 text-xs font-semibold uppercase tracking-wider text-tertiary">
                  Recent Events
                </p>
                <div className="space-y-2">
                  {preflight.recentEvents.map((e, i) => (
                    <div key={i} className="flex gap-2">
                      <FileText className="mt-0.5 h-3 w-3 flex-shrink-0 text-tertiary" />
                      <div>
                        <p className="text-xs leading-relaxed text-secondary">
                          {e.summary || e.type.replace(/_/g, ' ')}
                        </p>
                        <p className="mt-0.5 text-xs text-tertiary">
                          {new Date(e.date).toLocaleDateString('en-IN')}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  )
}
