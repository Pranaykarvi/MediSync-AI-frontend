'use client'

import { AppShell } from '@/components/layout/AppShell'
import { AlertsBootstrap } from '@/components/providers/AlertsBootstrap'
import { CommandPalette } from '@/components/layout/CommandPalette'
import { useAlertStore } from '@/store/useAlertStore'

export function AppShellClient({ children }: { children: React.ReactNode }) {
  const unreadCriticalCount = useAlertStore((s) => s.unreadCriticalCount)
  const activeAlerts = useAlertStore((s) => s.alerts.filter((a) => a.status === 'active').length)

  return (
    <AppShell notificationCount={activeAlerts || unreadCriticalCount}>
      <AlertsBootstrap />
      <CommandPalette />
      {children}
    </AppShell>
  )
}
