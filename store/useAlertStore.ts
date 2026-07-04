import { create } from 'zustand'
import type { Alert } from '@/types/alert'

interface AlertStore {
  alerts: Alert[]
  unreadCount: number
  setAlerts: (alerts: Alert[]) => void
  markAsRead: (id: string) => void
  markAllRead: () => void
  addAlert: (alert: Alert) => void
}

export const useAlertStore = create<AlertStore>((set) => ({
  alerts: [],
  unreadCount: 0,

  setAlerts: (alerts) =>
    set({ alerts, unreadCount: alerts.filter((a) => a.status === 'active').length }),

  markAsRead: (id) =>
    set((state) => {
      const alerts = state.alerts.map((a) =>
        a.id === id ? { ...a, status: 'reviewed' as const } : a
      )
      return { alerts, unreadCount: alerts.filter((a) => a.status === 'active').length }
    }),

  markAllRead: () =>
    set((state) => ({
      alerts: state.alerts.map((a) => ({ ...a, status: 'reviewed' as const })),
      unreadCount: 0,
    })),

  addAlert: (alert) =>
    set((state) => ({
      alerts: [alert, ...state.alerts],
      unreadCount: state.unreadCount + (alert.status === 'active' ? 1 : 0),
    })),
}))
