import apiClient from './client'
import type { Alert } from '@/types/alert'
import { mockAlerts } from '@/lib/mock'

export async function getAlerts(severity?: string): Promise<Alert[]> {
  try {
    const { data } = await apiClient.get<Alert[]>('/alerts', {
      params: severity ? { severity } : undefined,
    })
    return data
  } catch {
    if (!severity) return mockAlerts
    return mockAlerts.filter((a) => a.severity === severity)
  }
}

export async function updateAlertStatus(
  id: string,
  status: Alert['status']
): Promise<Alert> {
  try {
    const { data } = await apiClient.patch<Alert>(`/alerts/${id}`, { status })
    return data
  } catch {
    const alert = mockAlerts.find((a) => a.id === id)
    if (alert) {
      return {
        ...alert,
        status,
        reviewedAt:
          status === 'reviewed' || status === 'dismissed' || status === 'escalated'
            ? new Date().toISOString()
            : alert.reviewedAt,
      }
    }
    return { ...mockAlerts[0], id, status }
  }
}
