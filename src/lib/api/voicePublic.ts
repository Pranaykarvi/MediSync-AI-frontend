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
  escalationReason?: string
  startedAt: string
  endedAt?: string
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
