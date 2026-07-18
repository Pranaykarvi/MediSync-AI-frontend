'use client'

import { useState, useEffect, useRef, useCallback } from 'react'
import { X, Mic, MicOff, Phone } from 'lucide-react'
import { toast } from 'sonner'
import { VoiceSessionOrb } from './voice-session-orb'
import { createDoctorLineSession, sendVoiceTurn } from '@/lib/api/voice'
import type { VoiceSession } from '@/lib/api/voicePublic'
import type { AgentState } from './voice-session-orb'
import { useUltravoxCall, type UltravoxCallStatus } from '@/hooks/useUltravoxCall'

// ---------------------------------------------------------------------------
// LEGACY PATH: browser SpeechRecognition + speechSynthesis. Only used when the
// voice session has no metadata.ultravoxJoinUrl (older sessions). The Ultravox
// SDK path is the primary branch.
// ---------------------------------------------------------------------------
// Minimal local type covering the Web Speech API surface we use
type BrowserSR = {
  lang: string
  continuous: boolean
  interimResults: boolean
  onresult: ((e: { results: BrowserSRResultList }) => void) | null
  onend: (() => void) | null
  onerror: (() => void) | null
  start: () => void
  stop: () => void
}
type BrowserSRResultList = ArrayLike<ArrayLike<{ transcript: string }> & { isFinal: boolean }>
type BrowserSRCtor = new () => BrowserSR

function getSpeechRecognitionCtor(): BrowserSRCtor | undefined {
  if (typeof window === 'undefined') return undefined
  const w = window as unknown as {
    SpeechRecognition?: BrowserSRCtor
    webkitSpeechRecognition?: BrowserSRCtor
  }
  return w.SpeechRecognition ?? w.webkitSpeechRecognition
}

interface DoctorLineModalProps {
  patientId: string
  patientName: string
  onClose: () => void
}

// Clinical blue pair for the orb — distinct from Aarogya's default
const ORB_COLORS: [string, string] = ['#3B82F6', '#06B6D4']

function ultravoxStatusToAgentState(status: UltravoxCallStatus): AgentState {
  switch (status) {
    case 'listening':
      return 'listening'
    case 'thinking':
      return 'thinking'
    case 'speaking':
      return 'talking'
    default:
      return null
  }
}

export function DoctorLineModal({ patientId, patientName, onClose }: DoctorLineModalProps) {
  const [session, setSession] = useState<VoiceSession | null>(null)
  const [agentState, setAgentState] = useState<AgentState>(null)
  const [transcript, setTranscript] = useState<Array<{ speaker: 'user' | 'assistant'; text: string }>>([])
  const [isListening, setIsListening] = useState(false)
  const [interimText, setInterimText] = useState('')
  const [starting, setStarting] = useState(true)
  const recognitionRef = useRef<BrowserSR | null>(null)
  const scrollRef = useRef<HTMLDivElement>(null)

  const {
    status: uvStatus,
    transcripts: uvTranscripts,
    join,
    leave,
  } = useUltravoxCall()
  // Indices of final user transcripts already forwarded to the backend.
  const forwardedRef = useRef<Set<number>>(new Set())

  const isUltravox = Boolean(session?.metadata?.ultravoxJoinUrl)
  const uvConnected =
    uvStatus === 'connecting' ||
    uvStatus === 'idle' ||
    uvStatus === 'listening' ||
    uvStatus === 'thinking' ||
    uvStatus === 'speaking'

  // Create session on mount; PRIMARY PATH joins the Ultravox call immediately.
  useEffect(() => {
    let cancelled = false
    async function init() {
      try {
        const s = await createDoctorLineSession(patientId)
        if (cancelled) return
        setSession(s)
        setStarting(false)
        const joinUrl = s.metadata?.ultravoxJoinUrl
        if (joinUrl) {
          try {
            await join(joinUrl)
          } catch {
            if (!cancelled) toast.error('Failed to connect voice call')
          }
        }
      } catch {
        if (!cancelled) {
          toast.error('Failed to start patient line session')
          onClose()
        }
      }
    }
    void init()
    return () => { cancelled = true }
  }, [patientId, onClose, join])

  // Derived UI state for the Ultravox path
  const displayTranscript = isUltravox
    ? uvTranscripts
        .filter((t) => t.isFinal)
        .map((t) => ({
          speaker: t.speaker === 'agent' ? ('assistant' as const) : ('user' as const),
          text: t.text,
        }))
    : transcript
  const displayInterim = isUltravox
    ? uvTranscripts.filter((t) => !t.isFinal).at(-1)?.text ?? ''
    : interimText
  const displayAgentState = isUltravox ? ultravoxStatusToAgentState(uvStatus) : agentState

  // Scroll transcript to bottom on new entries
  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight
    }
  }, [displayTranscript.length])

  // PRIMARY PATH: forward final user transcripts so the server-side safety
  // interrupt / audit path still runs. The returned reply text/audio is NOT
  // used for speaking — Ultravox handles the audio — we only log it.
  useEffect(() => {
    if (!isUltravox || !session) return
    uvTranscripts.forEach((t, i) => {
      if (t.speaker !== 'user' || !t.isFinal) return
      if (forwardedRef.current.has(i)) return
      forwardedRef.current.add(i)
      sendVoiceTurn(session.id, t.text)
        .then((result) => {
          console.debug('[doctor-line] server turn reply (unused for speech):', result.turn.assistantText)
        })
        .catch(() => undefined)
    })
  }, [uvTranscripts, isUltravox, session])

  // LEGACY PATH: send a turn to the backend and speak the reply locally.
  const sendTurn = useCallback(async (text: string) => {
    if (!session || !text.trim()) return
    setTranscript(prev => [...prev, { speaker: 'user', text }])
    setAgentState('thinking')
    try {
      const result = await sendVoiceTurn(session.id, text)
      const reply = result.turn.assistantText
      setTranscript(prev => [...prev, { speaker: 'assistant', text: reply }])
      setAgentState('talking')
      // Speak the reply
      if (typeof window !== 'undefined' && window.speechSynthesis) {
        const utterance = new SpeechSynthesisUtterance(reply)
        utterance.lang = 'en-IN'
        utterance.onend = () => setAgentState(null)
        window.speechSynthesis.speak(utterance)
      } else {
        setTimeout(() => setAgentState(null), 2000)
      }
    } catch {
      toast.error('Failed to get response')
      setAgentState(null)
    }
  }, [session])

  // LEGACY PATH: browser SpeechRecognition capture.
  const startLegacyListening = useCallback(() => {
    const SRCtor = getSpeechRecognitionCtor()
    if (!SRCtor) { toast.error('Speech recognition not supported in this browser'); return }
    const rec = new SRCtor()
    rec.lang = 'en-IN'
    rec.continuous = false
    rec.interimResults = true
    rec.onresult = (e: { results: BrowserSRResultList }) => {
      const results = Array.from(e.results)
      const interim = results.map(r => r[0].transcript).join('')
      setInterimText(interim)
      const last = results[results.length - 1]
      if (last?.isFinal) {
        setInterimText('')
        void sendTurn(interim)
      }
    }
    rec.onend = () => { setIsListening(false); setAgentState(null) }
    rec.onerror = () => { setIsListening(false); setAgentState(null) }
    rec.start()
    recognitionRef.current = rec
    setIsListening(true)
    setAgentState('listening')
  }, [sendTurn])

  const stopLegacyListening = useCallback(() => {
    recognitionRef.current?.stop()
    setIsListening(false)
  }, [])

  // Mic button: on the Ultravox path this hangs up / rejoins the live call; on
  // the legacy path it toggles browser speech recognition.
  const handleMicToggle = useCallback(() => {
    if (isUltravox) {
      const joinUrl = session?.metadata?.ultravoxJoinUrl
      if (uvConnected) {
        void leave()
      } else if (joinUrl) {
        forwardedRef.current = new Set()
        void join(joinUrl).catch(() => toast.error('Failed to reconnect voice call'))
      }
      return
    }
    if (isListening) stopLegacyListening()
    else startLegacyListening()
  }, [isUltravox, session, uvConnected, leave, join, isListening, stopLegacyListening, startLegacyListening])

  const handleClose = useCallback(() => {
    void leave()
    onClose()
  }, [leave, onClose])

  // Clean up speech on unmount (the Ultravox hook auto-leaves its call).
  useEffect(() => {
    return () => {
      recognitionRef.current?.stop()
      if (typeof window !== 'undefined') {
        window.speechSynthesis?.cancel()
      }
    }
  }, [])

  const micActive = isUltravox ? uvConnected : isListening

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm">
      <div className="relative flex w-full max-w-md flex-col rounded-2xl border border-border-primary bg-background shadow-2xl">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-border-secondary px-5 py-4">
          <div>
            <p className="text-xs font-semibold uppercase tracking-widest text-blue-400">Patient Line</p>
            <h2 className="text-base font-semibold text-foreground">{patientName}</h2>
          </div>
          <button
            type="button"
            onClick={handleClose}
            className="rounded-lg p-1.5 text-tertiary transition-colors hover:bg-surface-secondary hover:text-foreground"
            aria-label="Close"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Orb */}
        <div className="flex flex-col items-center gap-4 py-6">
          {starting ? (
            <div className="flex h-48 w-48 items-center justify-center">
              <div className="h-8 w-8 animate-spin rounded-full border-2 border-blue-500 border-t-transparent" />
            </div>
          ) : (
            <VoiceSessionOrb
              colors={ORB_COLORS}
              agentState={displayAgentState}
              className="h-48 w-48"
            />
          )}
          <p className="text-sm text-secondary">
            {starting ? 'Starting session…' :
             isUltravox && uvStatus === 'connecting' ? 'Connecting…' :
             displayAgentState === 'listening' ? 'Listening…' :
             displayAgentState === 'thinking' ? 'Thinking…' :
             displayAgentState === 'talking' ? 'Speaking…' :
             'Ask about this patient'}
          </p>
          {displayInterim && (
            <p className="max-w-xs text-center text-sm italic text-tertiary">{displayInterim}</p>
          )}
        </div>

        {/* Transcript */}
        {displayTranscript.length > 0 && (
          <div
            ref={scrollRef}
            className="mx-4 mb-4 max-h-48 space-y-2 overflow-y-auto rounded-xl border border-border-secondary bg-surface-secondary p-3"
          >
            {displayTranscript.map((entry, i) => (
              <div key={i} className={`flex gap-2 ${entry.speaker === 'user' ? 'justify-end' : 'justify-start'}`}>
                <div
                  className={`max-w-[85%] rounded-lg px-3 py-2 text-sm ${
                    entry.speaker === 'user'
                      ? 'bg-blue-600 text-white'
                      : 'bg-surface-tertiary text-foreground'
                  }`}
                >
                  {entry.text}
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Controls */}
        <div className="flex items-center justify-center gap-4 border-t border-border-secondary px-5 py-4">
          <button
            type="button"
            onClick={handleMicToggle}
            disabled={starting || (!isUltravox && (agentState === 'thinking' || agentState === 'talking'))}
            className={`flex h-14 w-14 items-center justify-center rounded-full transition-all disabled:opacity-40 ${
              micActive
                ? 'bg-red-500/20 text-red-400 ring-2 ring-red-500/40 hover:bg-red-500/30'
                : 'bg-blue-600 text-white hover:bg-blue-500'
            }`}
            aria-label={micActive ? 'Stop' : 'Start speaking'}
          >
            {micActive ? <MicOff className="h-6 w-6" /> : <Mic className="h-6 w-6" />}
          </button>
          <button
            type="button"
            onClick={handleClose}
            className="flex h-10 w-10 items-center justify-center rounded-full bg-surface-secondary text-tertiary hover:bg-surface-tertiary"
            aria-label="End session"
          >
            <Phone className="h-4 w-4 rotate-[135deg]" />
          </button>
        </div>
      </div>
    </div>
  )
}
