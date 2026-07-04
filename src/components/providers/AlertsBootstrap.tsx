'use client'

import { useAlerts } from '@/hooks/useAlerts'

/** Loads alerts into Zustand on mount for sidebar badge + TopBar */
export function AlertsBootstrap() {
  useAlerts()
  return null
}
