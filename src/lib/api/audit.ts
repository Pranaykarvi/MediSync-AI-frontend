import apiClient from './client'
import type { AuditEntry } from '@/lib/mock/audit'
import { mockAuditLog } from '@/lib/mock'

// Re-export type for external consumers
export type { AuditEntry }

export interface AuditFilters {
  actor?: string
  action?: string
  from?: string
  to?: string
}

export async function getAuditLog(filters?: AuditFilters): Promise<AuditEntry[]> {
  try {
    const { data } = await apiClient.get<AuditEntry[]>('/audit', { params: filters })
    return data
  } catch {
    let results = [...mockAuditLog]

    if (filters?.actor) {
      const q = filters.actor.toLowerCase()
      results = results.filter((e) => e.actor.toLowerCase().includes(q))
    }
    if (filters?.action) {
      const q = filters.action.toLowerCase()
      results = results.filter((e) => e.actionType.toLowerCase().includes(q))
    }
    if (filters?.from) {
      const fromMs = new Date(`${filters.from}T00:00:00`).getTime()
      results = results.filter((e) => new Date(e.timestamp).getTime() >= fromMs)
    }
    if (filters?.to) {
      // Include the whole end day, not just its midnight
      const toMs = new Date(`${filters.to}T23:59:59.999`).getTime()
      results = results.filter((e) => new Date(e.timestamp).getTime() <= toMs)
    }

    // Return most recent first
    return results.sort((a, b) => b.timestamp.localeCompare(a.timestamp))
  }
}
