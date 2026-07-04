'use client'

import { useQuery } from '@tanstack/react-query'
import { getAuditLog, type AuditFilters } from '@/lib/api/audit'

export function useAuditLog(filters?: AuditFilters) {
  return useQuery({
    queryKey: ['audit', filters?.actor ?? '', filters?.action ?? '', filters?.from ?? '', filters?.to ?? ''],
    queryFn: () => getAuditLog(filters),
  })
}
