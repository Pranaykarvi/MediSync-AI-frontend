import apiClient from './client'

export interface AuditEntry {
  id: string
  timestamp: string
  actor: string
  actorRole: string
  actionType: string
  entityType: string
  entityId: string
  description: string
  ipAddress: string
}

export interface AuditFilters {
  actor?: string
  action?: string
  from?: string
  to?: string
}

export async function getAuditLog(filters?: AuditFilters): Promise<AuditEntry[]> {
  const { data } = await apiClient.get<AuditEntry[]>('/audit', { params: filters })

  // Apply date-range filtering client-side as well — the audit endpoint
  // filters by actor/action; from/to are refined here so the UI always
  // matches the selected range exactly (whole end day inclusive).
  let results = data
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
    const toMs = new Date(`${filters.to}T23:59:59.999`).getTime()
    results = results.filter((e) => new Date(e.timestamp).getTime() <= toMs)
  }

  return [...results].sort((a, b) => b.timestamp.localeCompare(a.timestamp))
}
