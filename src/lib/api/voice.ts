import apiClient from './client'
import type { VoiceSession, VoiceTurnResult } from './voicePublic'

export type { VoiceSession, VoiceTurnResult }

export async function createVoiceSession(payload: {
  persona: 'patient_intake' | 'doctor_dictation' | 'appointment_taker' | 'doctor_line'
  patientId?: string
  caseId?: string
  language?: string
}): Promise<VoiceSession> {
  const { data } = await apiClient.post<VoiceSession>('/voice/sessions', payload)
  return data
}

export async function createDoctorLineSession(patientId: string, language?: string): Promise<VoiceSession> {
  return createVoiceSession({ persona: 'doctor_line', patientId, language })
}

export async function sendVoiceTurn(
  sessionId: string,
  text: string,
  language?: string
): Promise<VoiceTurnResult> {
  const { data } = await apiClient.post<VoiceTurnResult>(`/voice/sessions/${sessionId}/turn`, {
    text,
    speaker: 'user',
    language,
  })
  return data
}

export async function confirmDictationDraft(
  sessionId: string,
  authorName?: string
): Promise<{ note: unknown; sessionId: string }> {
  const { data } = await apiClient.post(`/voice/sessions/${sessionId}/confirm-draft`, {
    authorName,
  })
  return data
}

export async function listVoiceSessions(params?: {
  persona?: string
  status?: string
}): Promise<VoiceSession[]> {
  const { data } = await apiClient.get<VoiceSession[]>('/voice/sessions', { params })
  return data
}

export async function createIntakeLink(payload: {
  patientId: string
  phone?: string
  language?: string
}): Promise<{ sessionId: string; token: string; intakeUrl: string }> {
  const { data } = await apiClient.post('/voice/intake-links', payload)
  return data
}
