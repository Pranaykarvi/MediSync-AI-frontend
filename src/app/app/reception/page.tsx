'use client'

import { useEffect, useRef, useState } from 'react'
import { useRouter } from 'next/navigation'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { toast } from 'sonner'
import {
  PhoneIncoming,
  PhoneOutgoing,
  Loader2,
  Stethoscope,
  ClipboardList,
  UserRound,
  ArrowUpRight,
  AlertTriangle,
  Archive,
  Check,
} from 'lucide-react'
import { cn } from '@/lib/utils'
import {
  getReceptionQueue,
  getReceptionQueueHistory,
  getReceptionQueueEntry,
  assignReceptionDoctor,
  updateReceptionQueueEntry,
  type ReceptionQueueEntry,
  type ReceptionUrgencyLevel,
} from '@/lib/api/reception'
import { StartIntakeDialog } from '@/components/reception/start-intake-dialog'

/* ---------- urgency styling (mirrors TriageBadge pill conventions) ---------- */

const URGENCY: Record<
  ReceptionUrgencyLevel,
  { label: string; text: string; border: string; dot: string; strip: string; pulse: boolean }
> = {
  routine: {
    label: 'Routine',
    text: 'text-[var(--triage-green-text)]',
    border: 'border-[var(--triage-green-text)]/40',
    dot: 'bg-[var(--triage-green-text)]',
    strip: 'var(--triage-green-text)',
    pulse: false,
  },
  urgent: {
    label: 'Urgent',
    text: 'text-[var(--triage-yellow-text)]',
    border: 'border-[var(--triage-yellow-text)]/40',
    dot: 'bg-[var(--triage-yellow-text)]',
    strip: 'var(--triage-yellow-text)',
    pulse: false,
  },
  critical: {
    label: 'Critical',
    text: 'text-[var(--triage-red-text)]',
    border: 'border-[var(--triage-red-text)]/40',
    dot: 'bg-[var(--triage-red-text)]',
    strip: 'var(--triage-red-text)',
    pulse: true,
  },
}

function UrgencyBadge({
  level,
  className,
}: {
  level: ReceptionUrgencyLevel | null
  className?: string
}) {
  if (!level) return null
  const config = URGENCY[level]
  return (
    <span
      className={cn(
        'inline-flex items-center gap-1.5 whitespace-nowrap rounded-full border bg-background px-2 py-0.5 text-xs font-medium',
        config.border,
        config.text,
        className
      )}
      aria-label={`Urgency: ${config.label}`}
    >
      <span
        className={cn('h-2 w-2 shrink-0 rounded-full', config.dot, config.pulse && 'animate-pulse')}
        aria-hidden
      />
      {config.label}
    </span>
  )
}

/* ---------- live call duration ---------- */

function formatDuration(ms: number): string {
  const totalSeconds = Math.floor(ms / 1000)
  const h = Math.floor(totalSeconds / 3600)
  const m = Math.floor((totalSeconds % 3600) / 60)
  const s = totalSeconds % 60
  const mm = h > 0 ? String(m).padStart(2, '0') : String(m)
  const ss = String(s).padStart(2, '0')
  return h > 0 ? `${h}:${mm}:${ss}` : `${mm}:${ss}`
}

function CallDuration({
  startedAt,
  endedAt,
  className,
}: {
  startedAt: string
  endedAt?: string | null
  className?: string
}) {
  const [now, setNow] = useState(() => Date.now())

  useEffect(() => {
    if (endedAt) return
    const t = setInterval(() => setNow(Date.now()), 1000)
    return () => clearInterval(t)
  }, [endedAt])

  const end = endedAt ? new Date(endedAt).getTime() : now
  const ms = Math.max(0, end - new Date(startedAt).getTime())

  return <span className={cn('font-mono-clinical text-xs', className)}>{formatDuration(ms)}</span>
}

function ListeningDots() {
  return (
    <span className="inline-flex items-center gap-0.5 text-tertiary">
      Listening
      {[0, 1, 2].map((i) => (
        <span
          key={i}
          className="inline-block h-1 w-1 rounded-full bg-tertiary animate-bounce"
          style={{ animationDelay: `${i * 150}ms` }}
          aria-hidden
        />
      ))}
    </span>
  )
}

/* ---------- queue card ---------- */

function QueueCard({
  entry,
  selected,
  onSelect,
}: {
  entry: ReceptionQueueEntry
  selected: boolean
  onSelect: () => void
}) {
  const strip = entry.urgencyLevel ? URGENCY[entry.urgencyLevel].strip : 'var(--border-primary)'
  return (
    <button
      type="button"
      onClick={onSelect}
      className={cn(
        'w-full cursor-pointer rounded-lg border bg-surface-primary p-3 text-left transition-colors',
        'border-l-4 min-h-[120px] flex flex-col justify-between gap-2',
        selected ? 'border-primary' : 'border-border-secondary hover:bg-surface-secondary'
      )}
      style={{ borderLeftColor: strip }}
      aria-pressed={selected}
    >
      <div className="flex items-start justify-between gap-2">
        <span
          className={cn(
            'min-w-0 truncate text-sm font-semibold',
            entry.patientName ? 'text-foreground' : 'text-tertiary font-medium'
          )}
        >
          {entry.patientName ?? 'Unknown patient'}
        </span>
        <UrgencyBadge level={entry.urgencyLevel} className="shrink-0" />
      </div>

      <div className="text-xs text-secondary leading-snug line-clamp-2 min-h-[2em]">
        {entry.chiefComplaint ? entry.chiefComplaint : <ListeningDots />}
      </div>

      <div className="flex items-center justify-between gap-2 text-xs text-tertiary">
        <CallDuration startedAt={entry.callStartedAt} endedAt={entry.callEndedAt} />
        <span>
          {entry.extractedSymptoms.length} symptom{entry.extractedSymptoms.length === 1 ? '' : 's'}{' '}
          captured
        </span>
      </div>
    </button>
  )
}

/* ---------- transcript ---------- */

function TranscriptPanel({
  transcript,
  autoScroll,
  onToggleAutoScroll,
}: {
  transcript: { speaker: 'user' | 'assistant' | 'system'; text: string; at: string }[] | undefined
  autoScroll: boolean
  onToggleAutoScroll: () => void
}) {
  const scrollRef = useRef<HTMLDivElement | null>(null)
  const length = transcript?.length ?? 0

  useEffect(() => {
    if (autoScroll && scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight
    }
  }, [length, autoScroll])

  return (
    <div className="flex h-full min-h-0 flex-col">
      <div className="flex items-center justify-between border-b border-border-secondary px-4 py-2">
        <h3 className="text-xs font-semibold uppercase tracking-[0.08em] text-tertiary">
          Live Transcript
        </h3>
        <label className="flex cursor-pointer items-center gap-1.5 text-xs text-tertiary">
          <input
            type="checkbox"
            checked={autoScroll}
            onChange={onToggleAutoScroll}
            className="h-3 w-3 accent-[var(--foreground)]"
          />
          Auto-scroll
        </label>
      </div>
      <div ref={scrollRef} className="min-h-0 flex-1 space-y-2 overflow-y-auto p-4">
        {!transcript || transcript.length === 0 ? (
          <p className="py-6 text-center text-sm text-tertiary">
            Waiting for conversation to begin...
          </p>
        ) : (
          transcript.map((t, i) =>
            t.speaker === 'system' ? (
              <p key={i} className="text-center text-xs italic text-tertiary">
                {t.text}
              </p>
            ) : (
              <div
                key={i}
                className={cn('flex', t.speaker === 'user' ? 'justify-end' : 'justify-start')}
              >
                <div
                  className={cn(
                    'max-w-[80%] rounded-xl px-3 py-2 text-sm leading-snug',
                    t.speaker === 'user'
                      ? 'bg-surface-tertiary text-foreground'
                      : 'border border-info/20 bg-info-bg text-foreground'
                  )}
                >
                  {t.text}
                </div>
              </div>
            )
          )
        )}
      </div>
    </div>
  )
}

/* ---------- page ---------- */

function localToday(): string {
  return new Date().toLocaleDateString('en-CA') // YYYY-MM-DD
}

export default function ReceptionPage() {
  const router = useRouter()
  const queryClient = useQueryClient()
  const [selectedId, setSelectedId] = useState<string | null>(null)
  const [autoScroll, setAutoScroll] = useState(true)
  const [intakeOpen, setIntakeOpen] = useState(false)
  const [assignedName, setAssignedName] = useState<string | null>(null)
  const prevActiveRef = useRef<Map<string, string | null> | null>(null)

  const queueQuery = useQuery({
    queryKey: ['reception', 'queue'],
    queryFn: getReceptionQueue,
    refetchInterval: 3000,
  })

  const today = localToday()
  const historyQuery = useQuery({
    queryKey: ['reception', 'history', today],
    queryFn: () => getReceptionQueueHistory({ date: today, limit: 25 }),
    refetchInterval: 30000,
  })

  const detailQuery = useQuery({
    queryKey: ['reception', 'queue', selectedId],
    queryFn: () => getReceptionQueueEntry(selectedId as string),
    enabled: Boolean(selectedId),
    refetchInterval: 3000,
  })

  const entries = queueQuery.data

  // Detect active → completed transitions across refetches.
  useEffect(() => {
    if (!entries) return
    const prev = prevActiveRef.current
    if (prev) {
      let anyCompleted = false
      for (const [id, name] of prev) {
        if (!entries.some((e) => e.id === id)) {
          anyCompleted = true
          toast.info(`Call with ${name ?? 'unknown patient'} completed`)
        }
      }
      if (anyCompleted) {
        void queryClient.invalidateQueries({ queryKey: ['reception', 'history'] })
      }
    }
    prevActiveRef.current = new Map(entries.map((e) => [e.id, e.patientName]))
  }, [entries, queryClient])

  // Reset per-call UI state when switching calls.
  useEffect(() => {
    setAssignedName(null)
    setAutoScroll(true)
  }, [selectedId])

  const assignMutation = useMutation({
    mutationFn: (payload: { doctorId: string; doctorName: string }) =>
      assignReceptionDoctor(selectedId as string, payload),
    onSuccess: (_data, payload) => {
      setAssignedName(payload.doctorName)
      toast.success(`Assigned to ${payload.doctorName}`)
      void queryClient.invalidateQueries({ queryKey: ['reception'] })
    },
    onError: () => toast.error('Could not assign doctor'),
  })

  const updateMutation = useMutation({
    mutationFn: (updates: {
      urgencyLevel?: ReceptionUrgencyLevel
      urgencyReason?: string
      status?: 'completed'
    }) => updateReceptionQueueEntry(selectedId as string, updates),
    onSuccess: (_data, updates) => {
      if (updates.status === 'completed') toast.success('Call archived')
      else if (updates.urgencyLevel) toast.success('Marked urgent')
      void queryClient.invalidateQueries({ queryKey: ['reception'] })
    },
    onError: () => toast.error('Could not update the call'),
  })

  const detail = detailQuery.data
  const listEntry = entries?.find((e) => e.id === selectedId)
  const selected = detail ?? listEntry
  const callEnded = Boolean(selected && selected.status !== 'active')
  const suggestions = (detail?.suggestedDoctors ?? []).slice(0, 3)
  const isAssigned = Boolean(selected?.assignedToDoctorId)
  const symptoms = detail?.extractedSymptoms ?? []
  const medications = detail?.extractedMedications ?? []
  const chiefComplaint = detail?.chiefComplaint ?? listEntry?.chiefComplaint ?? null

  const handleCreateCase = () => {
    if (!selected) return
    const params = new URLSearchParams({
      patientId: selected.patientId ?? '',
      chiefComplaint: chiefComplaint ?? '',
      symptoms: symptoms.join(','),
      prefill: 'true',
    })
    router.push(`/app/cases/new?${params.toString()}`)
  }

  return (
    <div className="fullbleed-workspace flex flex-col bg-background">
      {/* Page header */}
      <div className="flex shrink-0 items-center justify-between gap-4 border-b border-border-secondary px-6 py-4">
        <div className="min-w-0">
          <h1 className="font-display text-xl font-semibold tracking-tight text-foreground">
            Reception
          </h1>
          <p className="text-xs text-tertiary">
            Aarogya voice intake — live call queue and triage
          </p>
        </div>
        <button type="button" className="btn-primary" onClick={() => setIntakeOpen(true)}>
          <PhoneOutgoing className="h-4 w-4" aria-hidden />
          Start Intake Call
        </button>
      </div>

      <div className="flex min-h-0 flex-1">
        {/* LEFT: queue */}
        <aside className="flex w-[360px] shrink-0 flex-col border-r border-border-secondary">
          <div className="flex shrink-0 items-center justify-between border-b border-border-secondary px-4 py-3">
            <h2 className="text-sm font-semibold text-foreground">Active Calls</h2>
            <span className="inline-flex h-5 min-w-5 items-center justify-center rounded-full border border-border-primary bg-surface-secondary px-1.5 font-mono-clinical text-xs text-foreground">
              {entries?.length ?? 0}
            </span>
          </div>

          <div className="min-h-0 flex-1 overflow-y-auto p-3">
            {queueQuery.isLoading ? (
              <div className="space-y-3">
                {[0, 1, 2].map((i) => (
                  <div
                    key={i}
                    className="h-[120px] animate-pulse rounded-lg border border-border-secondary bg-surface-secondary"
                  />
                ))}
              </div>
            ) : !entries || entries.length === 0 ? (
              <div className="flex flex-col items-center gap-2 py-10 text-center">
                <PhoneIncoming className="h-6 w-6 text-tertiary" aria-hidden />
                <p className="text-sm text-tertiary">No active calls right now.</p>
              </div>
            ) : (
              <div className="space-y-3">
                {entries.map((entry) => (
                  <QueueCard
                    key={entry.id}
                    entry={entry}
                    selected={entry.id === selectedId}
                    onSelect={() => setSelectedId(entry.id)}
                  />
                ))}
              </div>
            )}

            {/* Today's completed calls */}
            <div className="mt-6">
              <h3 className="mb-2 px-1 text-[11px] font-medium uppercase tracking-[0.08em] text-tertiary">
                Today&apos;s Completed Calls
              </h3>
              {historyQuery.isLoading ? (
                <p className="px-1 text-xs text-tertiary">Loading…</p>
              ) : !historyQuery.data || historyQuery.data.length === 0 ? (
                <p className="px-1 text-xs text-tertiary">No completed calls today.</p>
              ) : (
                <ul className="space-y-1">
                  {historyQuery.data.map((entry) => (
                    <li key={entry.id}>
                      <button
                        type="button"
                        onClick={() => setSelectedId(entry.id)}
                        className={cn(
                          'w-full rounded-md px-2 py-1.5 text-left transition-colors hover:bg-surface-secondary',
                          entry.id === selectedId && 'bg-surface-secondary'
                        )}
                      >
                        <span className="flex items-center justify-between gap-2">
                          <span className="min-w-0 truncate text-xs font-medium text-foreground">
                            {entry.patientName ?? 'Unknown patient'}
                          </span>
                          <span className="shrink-0 font-mono-clinical text-2xs text-tertiary">
                            {new Date(entry.callStartedAt).toLocaleTimeString([], {
                              hour: '2-digit',
                              minute: '2-digit',
                            })}
                          </span>
                        </span>
                        <span className="block truncate text-xs text-tertiary">
                          {entry.chiefComplaint ?? 'No chief complaint recorded'}
                        </span>
                      </button>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </div>
        </aside>

        {/* RIGHT: detail */}
        <section className="flex min-h-0 flex-1 flex-col">
          {!selected ? (
            <div className="flex flex-1 flex-col items-center justify-center gap-3 p-6 text-center">
              <div className="flex h-14 w-14 items-center justify-center rounded-lg border border-border-secondary bg-surface-secondary">
                <PhoneIncoming className="h-6 w-6 text-tertiary" aria-hidden />
              </div>
              <p className="text-sm text-tertiary">Select an active call to view details</p>
            </div>
          ) : (
            <>
              {/* Header bar */}
              <div className="flex shrink-0 flex-wrap items-center gap-3 border-b border-border-secondary px-5 py-3">
                <span
                  className={cn(
                    'text-base font-semibold',
                    selected.patientName ? 'text-foreground' : 'text-tertiary'
                  )}
                >
                  {selected.patientName ?? 'Unknown patient'}
                </span>
                <UrgencyBadge level={selected.urgencyLevel} />
                <span className="flex items-center gap-1.5 text-xs text-secondary">
                  {callEnded ? (
                    <>
                      <span className="h-2 w-2 rounded-full bg-tertiary" aria-hidden />
                      Call ended
                    </>
                  ) : (
                    <>
                      <span className="relative flex h-2 w-2" aria-hidden>
                        <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-success opacity-60" />
                        <span className="relative inline-flex h-2 w-2 rounded-full bg-success" />
                      </span>
                      Call in progress
                    </>
                  )}
                </span>
                <CallDuration
                  startedAt={selected.callStartedAt}
                  endedAt={selected.callEndedAt}
                  className="text-secondary"
                />
              </div>

              {/* Live transcript (~40% height) */}
              <div className="h-[40%] min-h-[200px] shrink-0 border-b border-border-secondary">
                <TranscriptPanel
                  transcript={detail?.transcript}
                  autoScroll={autoScroll}
                  onToggleAutoScroll={() => setAutoScroll((v) => !v)}
                />
              </div>

              {/* Lower content */}
              <div className="min-h-0 flex-1 space-y-4 overflow-y-auto p-5">
                {/* Suggested doctors */}
                <div className="rounded-xl border border-border-primary bg-background">
                  <div className="border-b border-border-secondary px-4 py-3">
                    <div className="flex items-center gap-2">
                      <Stethoscope className="h-4 w-4 text-tertiary" aria-hidden />
                      <h3 className="text-sm font-semibold text-foreground">Suggested Doctors</h3>
                    </div>
                    {chiefComplaint && (
                      <p className="mt-0.5 truncate text-xs text-tertiary">
                        Based on: {chiefComplaint}
                      </p>
                    )}
                  </div>
                  <div className="space-y-2 p-4">
                    {assignedName ? (
                      <span className="inline-flex items-center gap-1.5 rounded-full border border-success/40 bg-background px-2.5 py-1 text-xs font-medium text-success">
                        <Check className="h-3.5 w-3.5" aria-hidden />
                        Assigned to {assignedName}
                      </span>
                    ) : isAssigned ? (
                      <span className="inline-flex items-center gap-1.5 rounded-full border border-success/40 bg-background px-2.5 py-1 text-xs font-medium text-success">
                        <Check className="h-3.5 w-3.5" aria-hidden />
                        Doctor assigned
                      </span>
                    ) : null}

                    {suggestions.length === 0 ? (
                      callEnded ? (
                        <p className="py-2 text-sm text-tertiary">No doctor suggestions.</p>
                      ) : (
                        <p className="flex items-center gap-2 py-2 text-sm text-tertiary">
                          <Loader2 className="h-4 w-4 animate-spin" aria-hidden />
                          Analysing symptoms...
                        </p>
                      )
                    ) : (
                      suggestions.map((doc, index) => {
                        const pct =
                          doc.score <= 1 ? Math.round(doc.score * 100) : Math.round(doc.score)
                        return (
                          <div
                            key={doc.doctorId}
                            className="flex items-center gap-3 rounded-lg border border-border-secondary bg-surface-primary px-3 py-2.5"
                          >
                            <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full border border-border-primary bg-surface-secondary font-mono-clinical text-xs text-foreground">
                              {index + 1}
                            </span>
                            <span className="min-w-0 flex-1">
                              <span className="flex items-baseline gap-2">
                                <span className="truncate text-sm font-medium text-foreground">
                                  {doc.doctorName}
                                </span>
                                <span className="shrink-0 text-xs text-tertiary">
                                  {doc.specialty}
                                </span>
                                <span className="shrink-0 font-mono-clinical text-xs text-secondary">
                                  {pct}% match
                                </span>
                              </span>
                              {doc.matchReason && (
                                <span className="block truncate text-xs italic text-tertiary">
                                  {doc.matchReason}
                                </span>
                              )}
                            </span>
                            <button
                              type="button"
                              className="btn-secondary btn-sm shrink-0"
                              disabled={isAssigned || Boolean(assignedName) || assignMutation.isPending}
                              onClick={() =>
                                assignMutation.mutate({
                                  doctorId: doc.doctorId,
                                  doctorName: doc.doctorName,
                                })
                              }
                            >
                              Assign to this patient
                            </button>
                          </div>
                        )
                      })
                    )}
                  </div>
                </div>

                {/* Clinical data */}
                <div className="rounded-xl border border-border-primary bg-background">
                  <div className="flex items-center gap-2 border-b border-border-secondary px-4 py-3">
                    <ClipboardList className="h-4 w-4 text-tertiary" aria-hidden />
                    <h3 className="text-sm font-semibold text-foreground">Clinical Data</h3>
                  </div>
                  <div className="space-y-3 p-4">
                    {symptoms.length === 0 && medications.length === 0 && !chiefComplaint ? (
                      <p className="py-2 text-sm text-tertiary">
                        Aarogya is still collecting information...
                      </p>
                    ) : (
                      <>
                        {chiefComplaint && (
                          <div className="rounded-lg border border-border-secondary bg-surface-primary px-3 py-2">
                            <p className="text-sm italic text-secondary">
                              &ldquo;{chiefComplaint}&rdquo;
                            </p>
                          </div>
                        )}
                        {symptoms.length > 0 && (
                          <div>
                            <p className="mb-1.5 text-xs font-medium uppercase tracking-[0.08em] text-tertiary">
                              Symptoms
                            </p>
                            <div className="flex flex-wrap gap-1.5">
                              {symptoms.map((s) => (
                                <span
                                  key={s}
                                  className="rounded-full border border-border-primary bg-surface-secondary px-2.5 py-0.5 text-xs text-foreground"
                                >
                                  {s}
                                </span>
                              ))}
                            </div>
                          </div>
                        )}
                        {medications.length > 0 && (
                          <div>
                            <p className="mb-1.5 text-xs font-medium uppercase tracking-[0.08em] text-tertiary">
                              Medications
                            </p>
                            <div className="flex flex-wrap gap-1.5">
                              {medications.map((m) => (
                                <span
                                  key={m}
                                  className="rounded-full border border-warning/40 bg-warning-bg px-2.5 py-0.5 text-xs text-warning"
                                >
                                  {m}
                                </span>
                              ))}
                            </div>
                          </div>
                        )}
                      </>
                    )}
                  </div>
                </div>

                {/* Action row */}
                <div className="flex flex-wrap items-center gap-2 pb-2">
                  <button type="button" className="btn-primary" onClick={handleCreateCase}>
                    <ArrowUpRight className="h-4 w-4" aria-hidden />
                    Create Case
                  </button>
                  <button
                    type="button"
                    className="btn-secondary"
                    disabled={!selected.patientId}
                    onClick={() => {
                      if (selected.patientId) router.push(`/app/patients/${selected.patientId}`)
                    }}
                  >
                    <UserRound className="h-4 w-4" aria-hidden />
                    View Patient
                  </button>
                  <button
                    type="button"
                    className="btn-secondary !border-warning/50 !text-warning hover:!bg-warning-bg"
                    disabled={
                      updateMutation.isPending ||
                      selected.urgencyLevel === 'urgent' ||
                      selected.urgencyLevel === 'critical'
                    }
                    onClick={() =>
                      updateMutation.mutate({
                        urgencyLevel: 'urgent',
                        urgencyReason: 'Marked urgent by reception',
                      })
                    }
                  >
                    <AlertTriangle className="h-4 w-4" aria-hidden />
                    Mark Urgent
                  </button>
                  <button
                    type="button"
                    className="inline-flex h-10 items-center gap-2 rounded-md px-4 text-sm font-medium text-tertiary transition-colors hover:bg-surface-secondary hover:text-foreground disabled:cursor-not-allowed disabled:opacity-45"
                    disabled={updateMutation.isPending || callEnded}
                    onClick={() => updateMutation.mutate({ status: 'completed' })}
                  >
                    <Archive className="h-4 w-4" aria-hidden />
                    End and Archive
                  </button>
                </div>
              </div>
            </>
          )}
        </section>
      </div>

      <StartIntakeDialog open={intakeOpen} onClose={() => setIntakeOpen(false)} />
    </div>
  )
}
