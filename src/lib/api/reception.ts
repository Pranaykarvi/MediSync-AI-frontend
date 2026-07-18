import apiClient from './client'
import type { VoiceTranscriptEntry } from './voicePublic'

export type ReceptionUrgencyLevel = 'routine' | 'urgent' | 'critical'

export type ReceptionQueueStatus = 'active' | 'completed' | 'transferred' | 'abandoned'

export interface SuggestedDoctor {
  doctorId: string
  doctorName: string
  specialty: string
  score: number
  matchReason: string
}

export interface ReceptionQueueEntry {
  id: string
  voiceSessionId: string
  patientId: string | null
  patientName: string | null
  chiefComplaint: string | null
  urgencyLevel: ReceptionUrgencyLevel | null
  urgencyReason: string | null
  suggestedDoctors: SuggestedDoctor[]
  extractedSymptoms: string[]
  extractedMedications: string[]
  status: ReceptionQueueStatus
  callStartedAt: string
  callEndedAt: string | null
  assignedToDoctorId: string | null
}

export interface ReceptionQueueEntryDetail extends ReceptionQueueEntry {
  transcript: VoiceTranscriptEntry[]
}

export async function getReceptionQueue(): Promise<ReceptionQueueEntry[]> {
  const { data } = await apiClient.get<ReceptionQueueEntry[]>('/reception/queue')
  return data
}

export async function getReceptionQueueHistory(params?: {
  date?: string
  limit?: number
  offset?: number
}): Promise<ReceptionQueueEntry[]> {
  const { data } = await apiClient.get<ReceptionQueueEntry[]>('/reception/queue/history', {
    params,
  })
  return data
}

export async function getReceptionQueueEntry(id: string): Promise<ReceptionQueueEntryDetail> {
  const { data } = await apiClient.get<ReceptionQueueEntryDetail>(`/reception/queue/${id}`)
  return data
}

export async function assignReceptionDoctor(
  id: string,
  payload: { doctorId: string; doctorName: string }
): Promise<ReceptionQueueEntry> {
  const { data } = await apiClient.patch<ReceptionQueueEntry>(
    `/reception/queue/${id}/assign`,
    payload
  )
  return data
}

export async function updateReceptionQueueEntry(
  id: string,
  updates: {
    urgencyLevel?: ReceptionUrgencyLevel
    urgencyReason?: string
    status?: 'completed'
  }
): Promise<ReceptionQueueEntry> {
  const { data } = await apiClient.patch<ReceptionQueueEntry>(`/reception/queue/${id}`, updates)
  return data
}
