'use client'

import { useCallback, useEffect, useRef, useState } from 'react'
import type { UltravoxSession } from 'ultravox-client'

export type UltravoxCallStatus =
  | 'idle'
  | 'connecting'
  | 'listening'
  | 'thinking'
  | 'speaking'
  | 'disconnected'

export interface UltravoxTranscript {
  speaker: 'user' | 'agent'
  text: string
  isFinal: boolean
}

/**
 * Maps ultravox-client UltravoxSessionStatus values onto the hook's status union.
 * The SDK reports: 'disconnected' | 'disconnecting' | 'connecting' | 'idle' |
 * 'listening' | 'thinking' | 'speaking'.
 */
function mapStatus(raw: string): UltravoxCallStatus {
  switch (raw) {
    case 'connecting':
      return 'connecting'
    case 'idle':
      return 'idle'
    case 'listening':
      return 'listening'
    case 'thinking':
      return 'thinking'
    case 'speaking':
      return 'speaking'
    case 'disconnected':
    case 'disconnecting':
    default:
      return 'disconnected'
  }
}

export interface UseUltravoxCallResult {
  status: UltravoxCallStatus
  transcripts: UltravoxTranscript[]
  muted: boolean
  join: (joinUrl: string) => Promise<void>
  leave: () => Promise<void>
  toggleMute: () => void
}

/**
 * Client hook wrapping the official ultravox-client SDK. One UltravoxSession is
 * created per join(); leave() (and unmount) tears it down.
 */
export function useUltravoxCall(): UseUltravoxCallResult {
  const [status, setStatus] = useState<UltravoxCallStatus>('idle')
  const [transcripts, setTranscripts] = useState<UltravoxTranscript[]>([])
  const [muted, setMuted] = useState(false)
  const sessionRef = useRef<UltravoxSession | null>(null)

  const toggleMute = useCallback(() => {
    const session = sessionRef.current
    if (!session) return
    session.toggleMicMute()
    setMuted(session.isMicMuted)
  }, [])

  const leave = useCallback(async () => {
    const session = sessionRef.current
    sessionRef.current = null
    if (session) {
      try {
        await session.leaveCall()
      } catch {
        // Session may already be closed; nothing to do.
      }
    }
    setStatus('disconnected')
  }, [])

  const join = useCallback(
    async (joinUrl: string) => {
      // Tear down any previous call before starting a new one.
      if (sessionRef.current) {
        await leave()
      }
      setStatus('connecting')
      setTranscripts([])
      setMuted(false)

      // Dynamic import keeps this SSR-safe (the SDK touches browser APIs).
      const { UltravoxSession } = await import('ultravox-client')
      const session = new UltravoxSession()
      sessionRef.current = session

      session.addEventListener('status', () => {
        if (sessionRef.current !== session) return
        setStatus(mapStatus(String(session.status)))
      })

      session.addEventListener('transcripts', () => {
        if (sessionRef.current !== session) return
        setTranscripts(
          session.transcripts.map((t) => ({
            speaker: t.speaker === 'agent' ? ('agent' as const) : ('user' as const),
            text: t.text,
            isFinal: t.isFinal,
          }))
        )
      })

      session.joinCall(joinUrl)
    },
    [leave]
  )

  // Auto-leave on unmount.
  useEffect(() => {
    return () => {
      const session = sessionRef.current
      sessionRef.current = null
      if (session) {
        void session.leaveCall().catch(() => undefined)
      }
    }
  }, [])

  return { status, transcripts, muted, join, leave, toggleMute }
}
