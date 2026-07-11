import apiClient from './client'
import type { TelemedicineSession } from '@/types/telemedicine'

export async function getSessions(): Promise<TelemedicineSession[]> {
  const { data } = await apiClient.get<TelemedicineSession[]>('/telemedicine/sessions')
  return data
}

export async function createSession(
  payload: Partial<TelemedicineSession>
): Promise<TelemedicineSession> {
  const { data } = await apiClient.post<TelemedicineSession>(
    '/telemedicine/sessions',
    payload
  )
  return data
}

export async function getSession(id: string): Promise<TelemedicineSession> {
  const { data } = await apiClient.get<TelemedicineSession>(`/telemedicine/sessions/${id}`)
  return data
}

export async function updateSession(
  id: string,
  updates: Partial<TelemedicineSession> & { notes?: string }
): Promise<TelemedicineSession> {
  const { data } = await apiClient.patch<TelemedicineSession>(
    `/telemedicine/sessions/${id}`,
    updates
  )
  return data
}
