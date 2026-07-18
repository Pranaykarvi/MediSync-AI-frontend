const API_BASE = process.env.NEXT_PUBLIC_API_BASE_URL || 'http://localhost:8000/api/v1'

export interface VoiceTranscriptEntry {
  speaker: 'user' | 'assistant' | 'system'
  text: string
  at: string
}

export interface VoiceSession {
  id: string
  accessToken?: string
  persona: string
  channel: string
  status: string
  transcript: VoiceTranscriptEntry[]
  draftNotes?: string
  caseId?: string
  joinUrl?: string
  escalationReason?: string
  startedAt: string
  endedAt?: string
  metadata?: {
    ultravoxJoinUrl?: string
    ultravoxCallId?: string
    voiceProvider?: string
    language?: string
  }
}

export interface VoiceTurnResult {
  turn: {
    assistantText: string
    escalated: boolean
    escalationReason?: string
    sessionStatus: string
  }
  session: VoiceSession
}

export async function getPublicVoiceSession(token: string): Promise<VoiceSession> {
  const res = await fetch(`${API_BASE}/public/voice/sessions/${token}`)
  if (!res.ok) throw new Error('Session not found')
  return res.json()
}

export class IntakeLinkError extends Error {
  constructor(message: string) {
    super(message)
    this.name = 'IntakeLinkError'
  }
}

export async function getIntakeJoinUrl(
  token: string
): Promise<{ joinUrl: string; sessionId: string; patientName?: string }> {
  const res = await fetch(`${API_BASE}/public/voice/sessions/${token}/join-url`)
  if (!res.ok) {
    let message = 'This intake link is invalid or has expired.'
    try {
      const body = (await res.json()) as { message?: string }
      if (body?.message) message = body.message
    } catch {
      // Non-JSON error body — keep the default message.
    }
    throw new IntakeLinkError(message)
  }
  return res.json()
}

export async function sendPublicVoiceTurn(
  token: string,
  text: string,
  language?: string
): Promise<VoiceTurnResult> {
  const res = await fetch(`${API_BASE}/public/voice/sessions/${token}/turn`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ text, language }),
  })
  if (!res.ok) throw new Error('Turn failed')
  return res.json()
}

export async function completePublicIntake(token: string): Promise<VoiceSession> {
  const res = await fetch(`${API_BASE}/public/voice/sessions/${token}/complete`, {
    method: 'POST',
  })
  if (!res.ok) throw new Error('Could not complete intake')
  return res.json()
}
