'use client'

import { use, useCallback, useEffect, useRef, useState } from 'react'
import { VoiceSessionOrb, MONO_ORB_COLORS, type AgentState } from '@/components/voice/voice-session-orb'
import {
  completePublicIntake,
  getPublicVoiceSession,
  sendPublicVoiceTurn,
  type VoiceSession,
} from '@/lib/api/voicePublic'

export default function VoiceIntakePage({ params }: { params: Promise<{ token: string }> }) {
  const { token } = use(params)
  const [session, setSession] = useState<VoiceSession | null>(null)
  const [agentState, setAgentState] = useState<AgentState>('listening')
  const [error, setError] = useState<string | null>(null)
  const [completed, setCompleted] = useState(false)
  const recognitionRef = useRef<BrowserSpeechRecognition | null>(null)

  type BrowserSpeechRecognition = {
    lang: string
    interimResults: boolean
    onresult: ((event: { results: { [index: number]: { [index: number]: { transcript: string } } } }) => void) | null
    onend: (() => void) | null
    start: () => void
    stop: () => void
  }

  useEffect(() => {
    getPublicVoiceSession(token)
      .then(setSession)
      .catch(() => setError('This intake link is invalid or has expired.'))
  }, [token])

  const speak = useCallback((text: string) => {
    if (typeof window === 'undefined' || !window.speechSynthesis) return
    setAgentState('talking')
    const utterance = new SpeechSynthesisUtterance(text)
    utterance.lang = 'en-IN'
    utterance.onend = () => setAgentState('listening')
    window.speechSynthesis.speak(utterance)
  }, [])

  const handleUserText = useCallback(
    async (text: string) => {
      setAgentState('thinking')
      try {
        const result = await sendPublicVoiceTurn(token, text)
        setSession(result.session)
        if (result.turn.escalated) {
          setError(result.turn.escalationReason ?? 'Urgent symptoms detected — a clinician will be alerted.')
          setAgentState(null)
          return
        }
        if (result.turn.assistantText) speak(result.turn.assistantText)
        else setAgentState('listening')
      } catch {
        setError('Could not process your response. Please try again.')
        setAgentState('listening')
      }
    },
    [token, speak]
  )

  const startListening = useCallback(() => {
    const w = window as unknown as {
      SpeechRecognition?: new () => BrowserSpeechRecognition
      webkitSpeechRecognition?: new () => BrowserSpeechRecognition
    }
    const SpeechRecognitionCtor = w.SpeechRecognition ?? w.webkitSpeechRecognition
    if (!SpeechRecognitionCtor) {
      setError('Voice input is not supported in this browser.')
      return
    }
    const recognition = new SpeechRecognitionCtor()
    recognition.lang = 'en-IN'
    recognition.interimResults = false
    recognition.onresult = (event) => {
      const transcript = event.results[0]?.[0]?.transcript?.trim()
      if (transcript) void handleUserText(transcript)
    }
    recognition.onend = () => {
      if (!completed && !error) recognition.start()
    }
    recognitionRef.current = recognition
    recognition.start()
    setAgentState('listening')
  }, [completed, error, handleUserText])

  useEffect(() => {
    if (!session || session.status !== 'in_progress' || completed) return
    const intro =
      session.transcript.length === 0
        ? 'Welcome to MediSync intake. Please tell me your main symptoms and how long you have had them.'
        : null
    if (intro) {
      speak(intro)
      const t = setTimeout(startListening, 2500)
      return () => clearTimeout(t)
    }
    startListening()
    return () => recognitionRef.current?.stop()
  }, [session, completed, speak, startListening])

  const finishIntake = async () => {
    recognitionRef.current?.stop()
    setAgentState('thinking')
    try {
      const done = await completePublicIntake(token)
      setSession(done)
      setCompleted(true)
      speak('Thank you. Your information has been sent to the clinical team for review.')
    } catch {
      setError('Could not complete intake. Please contact the clinic.')
    }
  }

  return (
    <div className="min-h-screen bg-background flex flex-col items-center justify-center p-6">
      <div className="w-full max-w-md text-center space-y-6">
        <div>
          <p className="text-xs font-medium uppercase tracking-widest text-tertiary mb-1">MediSync</p>
          <h1 className="font-display text-2xl text-foreground">Symptom Intake</h1>
          <p className="text-sm text-tertiary mt-1">
            AI-assisted collection only — no diagnosis is provided on this line.
          </p>
        </div>

        <div className="h-56 w-full rounded-card border border-border-secondary bg-surface-secondary overflow-hidden">
          <VoiceSessionOrb colors={MONO_ORB_COLORS} agentState={agentState} className="h-full w-full" />
        </div>

        {error && (
          <p className="text-sm text-danger bg-background border border-danger/40 rounded-md p-3">{error}</p>
        )}

        {session && !completed && !error && (
          <button
            type="button"
            onClick={() => void finishIntake()}
            className="rounded-md bg-foreground px-5 py-2 text-sm font-medium text-background"
          >
            Finish intake
          </button>
        )}

        {completed && session?.caseId && (
          <p className="text-sm text-secondary">
            Reference recorded. Case <span className="font-mono text-foreground">{session.caseId}</span> created for clinical review.
          </p>
        )}
      </div>
    </div>
  )
}
