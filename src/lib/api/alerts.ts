import apiClient from './client'
import { mockAlerts } from '@/lib/mock/alerts'
import type { Alert } from '@/types/alert'

export async function getAlerts(severity?: string): Promise<Alert[]> {
  try {
    const { data } = await apiClient.get<Alert[]>('/alerts', {
      params: severity ? { severity } : undefined,
    })
    return data
  } catch {
    if (!severity || severity === 'all') return mockAlerts
    return mockAlerts.filter((a) => a.severity === severity)
  }
}

export async function updateAlertStatus(
  id: string,
  status: Alert['status']
): Promise<Alert> {
  try {
    const { data } = await apiClient.put<Alert>(`/alerts/${id}`, { status })
    return data
  } catch {
    const found = mockAlerts.find((a) => a.id === id)
    if (!found) throw new Error(`Alert ${id} not found`)
    return { ...found, status }
  }
}
