'use client'

import { useCallback, useEffect, useRef, useState } from 'react'
import { Mic, Square, Check, X } from 'lucide-react'
import { cn } from '@/lib/utils/cn'
import {
  confirmDictationDraft,
  createVoiceSession,
  sendVoiceTurn,
} from '@/lib/api/voice'

interface DoctorDictationControlProps {
  caseId: string
  authorName?: string
  onNoteConfirmed?: () => void
  className?: string
}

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
  const [sessionId, setSessionId] = useState<string | null>(null)
  const [listening, setListening] = useState(false)
  const [draft, setDraft] = useState('')
  const [confirmOpen, setConfirmOpen] = useState(false)
  const [busy, setBusy] = useState(false)
  const recognitionRef = useRef<BrowserSpeechRecognition | null>(null)

  useEffect(() => {
    let cancelled = false
    createVoiceSession({ persona: 'doctor_dictation', caseId })
      .then((s) => {
        if (!cancelled) setSessionId(s.id)
      })
      .catch(() => undefined)
    return () => {
      cancelled = true
    }
  }, [caseId])

  const ensureSession = useCallback(async () => {
    if (sessionId) return sessionId
    const s = await createVoiceSession({ persona: 'doctor_dictation', caseId })
    setSessionId(s.id)
    return s.id
  }, [caseId, sessionId])

  const handleTranscript = useCallback(
    async (text: string) => {
      const sid = await ensureSession()
      setBusy(true)
      try {
        const result = await sendVoiceTurn(sid, text)
        if (result.session.draftNotes) setDraft(result.session.draftNotes)
      } finally {
        setBusy(false)
      }
    },
    [ensureSession]
  )

  const toggleListening = () => {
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

  const handleConfirm = async () => {
    if (!sessionId || !draft.trim()) return
    setBusy(true)
    try {
      await confirmDictationDraft(sessionId, authorName)
      setDraft('')
      setConfirmOpen(false)
      onNoteConfirmed?.()
    } finally {
      setBusy(false)
    }
  }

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
          onClick={toggleListening}
          disabled={busy}
          aria-pressed={listening}
          aria-label={listening ? 'Stop dictation' : 'Start dictation'}
          className={cn(
            'flex h-10 w-10 items-center justify-center rounded-md border border-border-secondary transition-colors',
            listening ? 'bg-foreground text-background' : 'bg-surface-secondary text-foreground hover:bg-background'
          )}
        >
          {listening ? <Square className="h-4 w-4" /> : <Mic className="h-4 w-4" />}
        </button>
        <div className="hidden sm:block min-w-[120px]">
          <p className="text-xs font-medium text-foreground">
            {listening ? 'Dictating…' : 'Dictate note'}
          </p>
          <p className="text-[10px] text-tertiary">
            {draft ? `${draft.length} chars in draft` : 'Tap mic to start'}
          </p>
        </div>
        {draft.trim().length > 0 && (
          <button
            type="button"
            onClick={() => setConfirmOpen(true)}
            className="rounded-md bg-foreground px-3 py-1.5 text-xs font-medium text-background"
          >
            Review
          </button>
        )}
        {listening && (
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
            className="w-full max-w-lg rounded-card border border-border-secondary bg-background p-5 shadow-lg"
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
                className="inline-flex items-center gap-1 rounded-md border border-border-secondary px-3 py-2 text-sm text-secondary"
              >
                <X className="h-4 w-4" /> Cancel
              </button>
              <button
                type="button"
                disabled={busy}
                onClick={() => void handleConfirm()}
                className="inline-flex items-center gap-1 rounded-md bg-foreground px-3 py-2 text-sm font-medium text-background"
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
