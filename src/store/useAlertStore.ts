import { create } from 'zustand'
import type { Alert } from '@/types/alert'

interface AlertState {
  alerts: Alert[]
  setAlerts: (alerts: Alert[]) => void
  unreadCriticalCount: number
  markAlertReviewed: (id: string, reviewedBy?: string) => void
  dismissAlert: (id: string) => void
}

function countCritical(alerts: Alert[]): number {
  return alerts.filter((a) => a.severity === 'critical' && a.status === 'active').length
}

export const useAlertStore = create<AlertState>((set) => ({
  alerts: [],
  unreadCriticalCount: 0,
  setAlerts: (alerts) => set({ alerts, unreadCriticalCount: countCritical(alerts) }),
  markAlertReviewed: (id, reviewedBy = 'Dr. Current User') =>
    set((s) => {
      const alerts = s.alerts.map((a) =>
        a.id === id
          ? {
              ...a,
              status: 'reviewed' as const,
              reviewedBy,
              reviewedAt: new Date().toISOString(),
            }
          : a
      )
      return { alerts, unreadCriticalCount: countCritical(alerts) }
    }),
  dismissAlert: (id) =>
    set((s) => {
      const alerts = s.alerts.map((a) =>
        a.id === id ? { ...a, status: 'dismissed' as const } : a
      )
      return { alerts, unreadCriticalCount: countCritical(alerts) }
    }),
}))
