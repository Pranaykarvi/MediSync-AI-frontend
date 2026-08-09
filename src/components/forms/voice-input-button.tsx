'use client'

import { useEffect, useRef, useState } from 'react'
import { Mic, MicOff, AlertCircle } from 'lucide-react'
import { motion, useReducedMotion } from 'framer-motion'
import { cn } from '@/lib/utils/cn'

// ── Minimal Web Speech API typings (not part of the TS DOM lib) ──────────────
interface SpeechRecognitionAlternativeLike {
  transcript: string
}
interface SpeechRecognitionResultLike {
  0: SpeechRecognitionAlternativeLike
  isFinal: boolean
}
interface SpeechRecognitionEventLike {
  results: { length: number; [index: number]: SpeechRecognitionResultLike }
}
interface SpeechRecognitionErrorEventLike {
  error: string
}
interface SpeechRecognitionLike {
  lang: string
  continuous: boolean
  interimResults: boolean
  start(): void
  stop(): void
  onresult: ((event: SpeechRecognitionEventLike) => void) | null
  onerror: ((event: SpeechRecognitionErrorEventLike) => void) | null
  onend: (() => void) | null
}
type SpeechRecognitionCtor = new () => SpeechRecognitionLike

function getSpeechRecognition(): SpeechRecognitionCtor | null {
  if (typeof window === 'undefined') return null
  const w = window as unknown as {
    SpeechRecognition?: SpeechRecognitionCtor
    webkitSpeechRecognition?: SpeechRecognitionCtor
  }
  return w.SpeechRecognition ?? w.webkitSpeechRecognition ?? null
}

interface VoiceInputButtonProps {
  /** Called with the recognized transcript when a phrase is captured. */
  onTranscript?: (text: string) => void
  /** BCP-47 language code, e.g. 'hi-IN', 'ta-IN'. Defaults to 'en-IN'. */
  language?: string
  /** Controlled recording flag (optional). */
  isRecording?: boolean
  onToggle?: (recording: boolean) => void
  className?: string
  label?: string
  disabled?: boolean
}

export function VoiceInputButton({
  onTranscript,
  language = 'en-IN',
  isRecording: controlledRecording,
  onToggle,
  className,
  label = 'Voice input',
  disabled = false,
}: VoiceInputButtonProps) {
  const [internalRecording, setInternalRecording] = useState(false)
  const [isSupported, setIsSupported] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const reducedMotion = useReducedMotion()
  const recognitionRef = useRef<SpeechRecognitionLike | null>(null)
  const isRecording = controlledRecording ?? internalRecording

  useEffect(() => {
    setIsSupported(getSpeechRecognition() !== null)
    return () => {
      try {
        recognitionRef.current?.stop()
      } catch {
        // already stopped
      }
      recognitionRef.current = null
    }
  }, [])

  function setRecording(next: boolean) {
    if (controlledRecording === undefined) setInternalRecording(next)
    onToggle?.(next)
  }

  function stop() {
    try {
      recognitionRef.current?.stop()
    } catch {
      // ignore
    }
    setRecording(false)
  }

  function start() {
    const Ctor = getSpeechRecognition()
    if (!Ctor) {
      setIsSupported(false)
      return
    }
    setError(null)
    const recognition = new Ctor()
    recognition.lang = language
    recognition.continuous = false
    recognition.interimResults = false

    recognition.onresult = (event) => {
      const first = event.results[0]
      const transcript = first?.[0]?.transcript?.trim()
      if (transcript) onTranscript?.(transcript)
      setRecording(false)
    }
    recognition.onerror = (event) => {
      setError(
        event.error === 'not-allowed'
          ? 'Microphone permission denied'
          : `Voice input error: ${event.error}`
      )
      setRecording(false)
    }
    recognition.onend = () => setRecording(false)

    recognitionRef.current = recognition
    try {
      recognition.start()
      setRecording(true)
    } catch {
      setError('Could not start voice input')
      setRecording(false)
    }
  }

  function handleClick() {
    if (isRecording) stop()
    else start()
  }

  if (!isSupported) {
    return (
      <span
        className={cn('inline-flex items-center gap-1 text-xs text-tertiary', className)}
        title="Voice input is not supported in this browser"
      >
        <AlertCircle className="h-4 w-4" aria-hidden />
        Voice unavailable
      </span>
    )
  }

  return (
    <div className="flex flex-col items-end gap-1">
      <button
        type="button"
        onClick={handleClick}
        disabled={disabled}
        aria-label={isRecording ? 'Stop voice input' : label}
        aria-pressed={isRecording}
        className={cn(
          'relative inline-flex items-center justify-center gap-2 rounded-md border px-3 py-2 text-sm transition-colors disabled:opacity-50',
          isRecording
            ? 'border-danger/40 bg-background text-danger'
            : 'border-border-primary bg-surface-secondary text-secondary hover:text-foreground hover:border-foreground/40',
          className
        )}
      >
        {isRecording ? (
          <MicOff className="h-4 w-4" aria-hidden />
        ) : (
          <Mic className="h-4 w-4" aria-hidden />
        )}
        <span>{isRecording ? 'Listening…' : 'Voice'}</span>
        {isRecording && (
          <span className="flex items-end gap-0.5 h-4 ml-1" aria-hidden>
            {[0, 1, 2, 3, 4].map((i) => (
              <motion.span
                key={i}
                className="w-0.5 rounded-full bg-danger"
                animate={reducedMotion ? { height: 8 } : { height: [4, 14, 6, 12, 4] }}
                transition={{
                  duration: 0.8,
                  repeat: Infinity,
                  delay: i * 0.1,
                  ease: 'easeInOut',
                }}
              />
            ))}
          </span>
        )}
      </button>
      {error && <p className="text-xs text-danger">{error}</p>}
    </div>
  )
}
