import apiClient from './client'
import type { Alert } from '@/types/alert'

export async function getAlerts(severity?: string): Promise<Alert[]> {
  const { data } = await apiClient.get<Alert[]>('/alerts', {
    params: severity && severity !== 'all' ? { severity } : undefined,
  })
  return data
}

export async function updateAlertStatus(
  id: string,
  status: Alert['status']
): Promise<Alert> {
  const { data } = await apiClient.put<Alert>(`/alerts/${id}`, { status })
  return data
}
