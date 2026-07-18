'use client'

import { useCallback, useEffect, useRef, useState } from 'react'
import { Mic, Square, Check, X } from 'lucide-react'
import { cn } from '@/lib/utils/cn'
import {
  confirmDictationDraft,
  createVoiceSession,
  sendVoiceTurn,
} from '@/lib/api/voice'
import type { VoiceSession } from '@/lib/api/voice'
import { useUltravoxCall } from '@/hooks/useUltravoxCall'

interface DoctorDictationControlProps {
  caseId: string
  authorName?: string
  onNoteConfirmed?: () => void
  className?: string
}

// ---------------------------------------------------------------------------
// LEGACY PATH: browser SpeechRecognition. Only used when the voice session has
// no metadata.ultravoxJoinUrl (older sessions). The Ultravox SDK path below is
// the primary branch.
// ---------------------------------------------------------------------------
type BrowserSpeechRecognition = {
  lang: string
  interimResults: boolean
  continuous: boolean
  start: () => void
  stop: () => void
  onresult: ((event: { results: { [index: number]: { [index: number]: { transcript: string } } } }) => void) | null
  onend: (() => void) | null
}

function getSpeechRecognitionCtor():
  | (new () => BrowserSpeechRecognition)
  | undefined {
  if (typeof window === 'undefined') return undefined
  const w = window as unknown as {
    SpeechRecognition?: new () => BrowserSpeechRecognition
    webkitSpeechRecognition?: new () => BrowserSpeechRecognition
  }
  return w.SpeechRecognition ?? w.webkitSpeechRecognition
}

export function DoctorDictationControl({
  caseId,
  authorName = 'Clinician',
  onNoteConfirmed,
  className,
}: DoctorDictationControlProps) {
  const [session, setSession] = useState<VoiceSession | null>(null)
  const [listening, setListening] = useState(false)
  const [draft, setDraft] = useState('')
  const [confirmOpen, setConfirmOpen] = useState(false)
  const [busy, setBusy] = useState(false)
  const recognitionRef = useRef<BrowserSpeechRecognition | null>(null)

  const {
    status: uvStatus,
    transcripts: uvTranscripts,
    join,
    leave,
  } = useUltravoxCall()
  // Indices of final user transcripts already forwarded to the backend.
  const forwardedRef = useRef<Set<number>>(new Set())

  const sessionId = session?.id ?? null
  const ultravoxJoinUrl = session?.metadata?.ultravoxJoinUrl
  const uvActive =
    uvStatus === 'connecting' ||
    uvStatus === 'idle' ||
    uvStatus === 'listening' ||
    uvStatus === 'thinking' ||
    uvStatus === 'speaking'

  useEffect(() => {
    let cancelled = false
    createVoiceSession({ persona: 'doctor_dictation', caseId })
      .then((s) => {
        if (!cancelled) setSession(s)
      })
      .catch(() => undefined)
    return () => {
      cancelled = true
    }
  }, [caseId])

  const ensureSession = useCallback(async () => {
    if (session) return session
    const s = await createVoiceSession({ persona: 'doctor_dictation', caseId })
    setSession(s)
    return s
  }, [caseId, session])

  const handleTranscript = useCallback(
    async (text: string) => {
      const s = await ensureSession()
      setBusy(true)
      try {
        // Keep the server-side draft note accumulating. The returned reply
        // text is ignored on the Ultravox path — Ultravox does the speaking.
        const result = await sendVoiceTurn(s.id, text)
        if (result.session.draftNotes) setDraft(result.session.draftNotes)
      } finally {
        setBusy(false)
      }
    },
    [ensureSession]
  )

  // PRIMARY PATH: forward final user transcripts from the Ultravox call so the
  // server-side draft keeps accumulating.
  useEffect(() => {
    if (!sessionId) return
    uvTranscripts.forEach((t, i) => {
      if (t.speaker !== 'user' || !t.isFinal) return
      if (forwardedRef.current.has(i)) return
      forwardedRef.current.add(i)
      void handleTranscript(t.text)
    })
  }, [uvTranscripts, sessionId, handleTranscript])

  const toggleListening = async () => {
    const s = await ensureSession().catch(() => null)
    const joinUrl = s?.metadata?.ultravoxJoinUrl

    // PRIMARY PATH: Ultravox call via the official SDK.
    if (joinUrl) {
      if (uvActive) {
        await leave()
      } else {
        forwardedRef.current = new Set()
        await join(joinUrl)
      }
      return
    }

    // LEGACY PATH: browser SpeechRecognition (sessions without a join URL).
    const SpeechRecognition = getSpeechRecognitionCtor()
    if (!SpeechRecognition) return

    if (listening && recognitionRef.current) {
      recognitionRef.current.stop()
      setListening(false)
      return
    }

    const recognition = new SpeechRecognition()
    recognition.lang = 'en-IN'
    recognition.interimResults = false
    recognition.continuous = true
    recognition.onresult = (event) => {
      const results = event.results as unknown as Array<{ 0?: { transcript?: string } }>
      const last = results[results.length - 1]
      const text = last?.[0]?.transcript?.trim()
      if (text) void handleTranscript(text)
    }
    recognition.onend = () => setListening(false)
    recognitionRef.current = recognition
    recognition.start()
    setListening(true)
  }

  // Stop the legacy recognizer on unmount (the Ultravox hook auto-leaves).
  useEffect(() => {
    return () => {
      recognitionRef.current?.stop()
    }
  }, [])

  const handleConfirm = async () => {
    if (!sessionId || !draft.trim()) return
    setBusy(true)
    try {
      if (uvActive) await leave()
      await confirmDictationDraft(sessionId, authorName)
      setDraft('')
      setConfirmOpen(false)
      onNoteConfirmed?.()
    } finally {
      setBusy(false)
    }
  }

  const isDictating = ultravoxJoinUrl ? uvActive : listening
  const liveText = uvActive
    ? uvTranscripts.filter((t) => t.speaker === 'user' && !t.isFinal).at(-1)?.text
    : undefined

  return (
    <>
      <div
        className={cn(
          'fixed bottom-6 right-6 z-40 flex items-center gap-2 rounded-xl border border-border-secondary bg-background px-3 py-2 shadow-sm',
          className
        )}
      >
        <button
          type="button"
          onClick={() => void toggleListening()}
          disabled={busy}
          aria-pressed={isDictating}
          aria-label={isDictating ? 'Stop dictation' : 'Start dictation'}
          className={cn(
            'flex h-10 w-10 items-center justify-center rounded-md border border-border-secondary transition-colors',
            isDictating ? 'bg-foreground text-background' : 'bg-surface-secondary text-foreground hover:bg-background'
          )}
        >
          {isDictating ? <Square className="h-4 w-4" /> : <Mic className="h-4 w-4" />}
        </button>
        <div className="hidden sm:block min-w-[120px] max-w-[220px]">
          <p className="text-xs font-medium text-foreground">
            {uvStatus === 'connecting'
              ? 'Connecting…'
              : isDictating
                ? 'Dictating…'
                : 'Dictate note'}
          </p>
          <p className="text-[10px] text-tertiary truncate">
            {liveText
              ? liveText
              : draft
                ? `${draft.length} chars in draft`
                : 'Tap mic to start'}
          </p>
        </div>
        {draft.trim().length > 0 && (
          <button
            type="button"
            onClick={() => setConfirmOpen(true)}
            className="btn-primary btn-sm"
          >
            Review
          </button>
        )}
        {isDictating && (
          <span className="flex gap-0.5 items-end h-4" aria-hidden>
            {[0, 1, 2].map((i) => (
              <span
                key={i}
                className="w-0.5 bg-foreground/70 animate-pulse rounded-full"
                style={{ height: `${8 + i * 4}px`, animationDelay: `${i * 120}ms` }}
              />
            ))}
          </span>
        )}
      </div>

      {confirmOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
          <div
            role="alertdialog"
            aria-labelledby="dictation-confirm-title"
            className="w-full max-w-lg rounded-xl border border-border-secondary bg-background p-6 shadow-sm"
          >
            <h2 id="dictation-confirm-title" className="text-base font-semibold text-foreground mb-2">
              Confirm clinical note
            </h2>
            <p className="text-xs text-tertiary mb-3">
              This note will be saved to the case record only after you confirm.
            </p>
            <div className="max-h-48 overflow-y-auto rounded-md border border-border-secondary bg-surface-secondary p-3 text-sm text-secondary whitespace-pre-wrap">
              {draft}
            </div>
            <div className="mt-4 flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setConfirmOpen(false)}
                className="btn-secondary btn-sm inline-flex items-center gap-1"
              >
                <X className="h-4 w-4" /> Cancel
              </button>
              <button
                type="button"
                disabled={busy}
                onClick={() => void handleConfirm()}
                className="btn-primary btn-sm inline-flex items-center gap-1"
              >
                <Check className="h-4 w-4" /> Save note
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  )
}
