'use client'

import { useState, useEffect, useRef, useCallback } from 'react'
import { X, Mic, MicOff, Phone } from 'lucide-react'
import { toast } from 'sonner'
import { VoiceSessionOrb } from './voice-session-orb'
import { createDoctorLineSession, sendVoiceTurn } from '@/lib/api/voice'
import type { VoiceSession } from '@/lib/api/voicePublic'
import type { AgentState } from './voice-session-orb'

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

export function DoctorLineModal({ patientId, patientName, onClose }: DoctorLineModalProps) {
  const [session, setSession] = useState<VoiceSession | null>(null)
  const [agentState, setAgentState] = useState<AgentState>(null)
  const [transcript, setTranscript] = useState<Array<{ speaker: 'user' | 'assistant'; text: string }>>([])
  const [isListening, setIsListening] = useState(false)
  const [interimText, setInterimText] = useState('')
  const [starting, setStarting] = useState(true)
  const recognitionRef = useRef<BrowserSR | null>(null)
  const scrollRef = useRef<HTMLDivElement>(null)

  // Create session on mount
  useEffect(() => {
    let cancelled = false
    async function init() {
      try {
        const s = await createDoctorLineSession(patientId)
        if (!cancelled) {
          setSession(s)
          setStarting(false)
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
  }, [patientId, onClose])

  // Scroll transcript to bottom on new entries
  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight
    }
  }, [transcript])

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

  const startListening = useCallback(() => {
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

  const stopListening = useCallback(() => {
    recognitionRef.current?.stop()
    setIsListening(false)
  }, [])

  // Clean up speech on unmount
  useEffect(() => {
    return () => {
      recognitionRef.current?.stop()
      if (typeof window !== 'undefined') {
        window.speechSynthesis?.cancel()
      }
    }
  }, [])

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
            onClick={onClose}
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
              agentState={agentState}
              className="h-48 w-48"
            />
          )}
          <p className="text-sm text-secondary">
            {starting ? 'Starting session…' :
             agentState === 'listening' ? 'Listening…' :
             agentState === 'thinking' ? 'Thinking…' :
             agentState === 'talking' ? 'Speaking…' :
             'Ask about this patient'}
          </p>
          {interimText && (
            <p className="max-w-xs text-center text-sm italic text-tertiary">{interimText}</p>
          )}
        </div>

        {/* Transcript */}
        {transcript.length > 0 && (
          <div
            ref={scrollRef}
            className="mx-4 mb-4 max-h-48 space-y-2 overflow-y-auto rounded-xl border border-border-secondary bg-surface-secondary p-3"
          >
            {transcript.map((entry, i) => (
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
            onClick={isListening ? stopListening : startListening}
            disabled={starting || agentState === 'thinking' || agentState === 'talking'}
            className={`flex h-14 w-14 items-center justify-center rounded-full transition-all disabled:opacity-40 ${
              isListening
                ? 'bg-red-500/20 text-red-400 ring-2 ring-red-500/40 hover:bg-red-500/30'
                : 'bg-blue-600 text-white hover:bg-blue-500'
            }`}
            aria-label={isListening ? 'Stop' : 'Start speaking'}
          >
            {isListening ? <MicOff className="h-6 w-6" /> : <Mic className="h-6 w-6" />}
          </button>
          <button
            type="button"
            onClick={onClose}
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
