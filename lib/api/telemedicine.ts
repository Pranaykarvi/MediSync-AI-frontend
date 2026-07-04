import apiClient from './client'
import type { TelemedicineSession } from '@/types/telemedicine'
import { mockTelemedicineSessions } from '@/lib/mock'

export async function getSessions(): Promise<TelemedicineSession[]> {
  try {
    const { data } = await apiClient.get<TelemedicineSession[]>('/telemedicine/sessions')
    return data
  } catch {
    return mockTelemedicineSessions
  }
}

export async function createSession(
  data: Partial<TelemedicineSession>
): Promise<TelemedicineSession> {
  try {
    const { data: created } = await apiClient.post<TelemedicineSession>(
      '/telemedicine/sessions',
      data
    )
    return created
  } catch {
    const newSession: TelemedicineSession = {
      id: `TELE-${Date.now()}`,
      caseId: data.caseId ?? '',
      patientId: data.patientId ?? '',
      patientName: data.patientName ?? '',
      doctorId: data.doctorId ?? '',
      doctorName: data.doctorName ?? '',
      scheduledAt: data.scheduledAt ?? new Date().toISOString(),
      status: data.status ?? 'scheduled',
      specialistId: data.specialistId,
      specialistName: data.specialistName,
      duration: data.duration,
      notes: data.notes,
      recordingUrl: data.recordingUrl,
    }
    return newSession
  }
}

export async function getSession(id: string): Promise<TelemedicineSession> {
  try {
    const { data } = await apiClient.get<TelemedicineSession>(
      `/telemedicine/sessions/${id}`
    )
    return data
  } catch {
    const session = mockTelemedicineSessions.find((s) => s.id === id)
    return session ?? { ...mockTelemedicineSessions[0], id }
  }
}
