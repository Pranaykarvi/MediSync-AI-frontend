'use client'

import { use, useEffect, useRef, useState } from 'react'
import { Phone, PhoneOff, Loader2 } from 'lucide-react'
import { cn } from '@/lib/utils'
import { VoiceSessionOrb, MONO_ORB_COLORS, type AgentState } from '@/components/voice/voice-session-orb'
import { useUltravoxCall, type UltravoxCallStatus } from '@/hooks/useUltravoxCall'
import { getIntakeJoinUrl, IntakeLinkError } from '@/lib/api/voicePublic'

function agentStateFor(status: UltravoxCallStatus): AgentState {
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

function statusText(status: UltravoxCallStatus): string {
  switch (status) {
    case 'connecting':
      return 'Connecting…'
    case 'thinking':
      return 'Aarogya is thinking…'
    case 'speaking':
      return 'Aarogya is speaking'
    default:
      return 'Aarogya is listening'
  }
}

export default function VoiceIntakePage({ params }: { params: Promise<{ token: string }> }) {
  const { token } = use(params)
  const { status, transcripts, join, leave } = useUltravoxCall()

  const [joinUrl, setJoinUrl] = useState<string | null>(null)
  const [patientName, setPatientName] = useState<string | null>(null)
  const [linkError, setLinkError] = useState<string | null>(null)
  const [loading, setLoading] = useState(true)
  const [ended, setEnded] = useState(false)
  const startedRef = useRef(false)

  useEffect(() => {
    let cancelled = false
    getIntakeJoinUrl(token)
      .then((res) => {
        if (cancelled) return
        setJoinUrl(res.joinUrl)
        setPatientName(res.patientName ?? null)
      })
      .catch((err: unknown) => {
        if (cancelled) return
        setLinkError(
          err instanceof IntakeLinkError
            ? err.message
            : 'This intake link is invalid or has expired.'
        )
      })
      .finally(() => {
        if (!cancelled) setLoading(false)
      })
    return () => {
      cancelled = true
    }
  }, [token])

  const inCall = startedRef.current && !ended && status !== 'idle' && status !== 'disconnected'
  const callDropped = startedRef.current && !ended && status === 'disconnected'

  const startCall = async () => {
    if (!joinUrl || inCall) return
    startedRef.current = true
    try {
      await join(joinUrl)
    } catch {
      startedRef.current = false
      setLinkError('Could not connect the call. Please check your microphone and try again.')
    }
  }

  const endCall = async () => {
    setEnded(true)
    await leave()
  }

  const lastLine = transcripts.length > 0 ? transcripts[transcripts.length - 1] : null

  return (
    <div className="flex min-h-dvh flex-col bg-background">
      {/* Wordmark */}
      <header className="shrink-0 pt-8 pb-2 text-center">
        <p className="text-[11px] font-medium uppercase tracking-[0.2em] text-tertiary">MediSync</p>
        <h1 className="font-display text-xl font-semibold text-foreground">Aarogya</h1>
        <p className="mt-0.5 text-xs text-tertiary">
          AI-assisted intake — no diagnosis is provided on this line.
        </p>
      </header>

      {loading ? (
        <main className="flex flex-1 flex-col items-center justify-center gap-3 p-6">
          <Loader2 className="h-6 w-6 animate-spin text-tertiary" aria-hidden />
          <p className="text-sm text-tertiary">Preparing your intake session…</p>
        </main>
      ) : linkError ? (
        <main className="flex flex-1 items-center justify-center p-6">
          <div className="w-full max-w-sm text-center">
            <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-full border border-border-secondary bg-surface-secondary">
              <PhoneOff className="h-6 w-6 text-tertiary" aria-hidden />
            </div>
            <p className="text-base font-medium text-foreground">{linkError}</p>
            <p className="mt-2 text-sm text-tertiary">
              If you still need help, please contact your clinic directly.
            </p>
          </div>
        </main>
      ) : ended ? (
        <main className="flex flex-1 items-center justify-center p-6">
          <div className="w-full max-w-sm text-center">
            <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-full border border-success/40 bg-success-bg">
              <Phone className="h-6 w-6 text-success" aria-hidden />
            </div>
            <p className="text-base font-medium text-foreground">
              Thank you, the care team will follow up.
            </p>
            <p className="mt-2 text-sm text-tertiary">You can close this page now.</p>
          </div>
        </main>
      ) : (
        <>
          <main className="flex min-h-0 flex-1 flex-col items-center justify-center gap-4 px-6">
            <div className="h-64 w-64 sm:h-72 sm:w-72">
              <VoiceSessionOrb
                colors={MONO_ORB_COLORS}
                agentState={inCall ? agentStateFor(status) : null}
                className="h-full w-full"
              />
            </div>

            <p
              className={cn(
                'text-center text-base font-medium',
                inCall ? 'text-foreground' : 'text-tertiary'
              )}
              aria-live="polite"
            >
              {inCall
                ? statusText(status)
                : callDropped
                  ? 'The call was disconnected.'
                  : patientName
                    ? `Hello, ${patientName} — ready when you are.`
                    : 'Ready when you are.'}
            </p>

            {inCall && lastLine && (
              <p className="max-w-md text-center text-sm text-tertiary line-clamp-2">
                {lastLine.speaker === 'agent' ? 'Aarogya: ' : 'You: '}
                {lastLine.text}
              </p>
            )}
          </main>

          <footer className="shrink-0 p-5 pb-8">
            <div className="mx-auto w-full max-w-md">
              {inCall ? (
                <button
                  type="button"
                  onClick={() => void endCall()}
                  className="flex min-h-[56px] w-full items-center justify-center gap-2 rounded-xl bg-danger text-base font-semibold text-white transition-opacity hover:opacity-90"
                >
                  <PhoneOff className="h-5 w-5" aria-hidden />
                  End Call
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() => void startCall()}
                  className="flex min-h-[56px] w-full items-center justify-center gap-2 rounded-xl bg-foreground text-base font-semibold text-background transition-opacity hover:opacity-90"
                >
                  <Phone className="h-5 w-5" aria-hidden />
                  {callDropped ? 'Reconnect' : 'Start Call'}
                </button>
              )}
              <p className="mt-3 text-center text-xs text-tertiary">
                {inCall
                  ? 'Speak naturally — Aarogya will guide you.'
                  : 'Your microphone will be used for this call.'}
              </p>
            </div>
          </footer>
        </>
      )}
    </div>
  )
}
