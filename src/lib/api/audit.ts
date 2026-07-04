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
      results = results.filter((e) => e.timestamp >= filters.from!)
    }
    if (filters?.to) {
      results = results.filter((e) => e.timestamp <= filters.to!)
    }

    // Return most recent first
    return results.sort((a, b) => b.timestamp.localeCompare(a.timestamp))
  }
}
