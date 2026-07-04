'use client'

import { useQuery } from '@tanstack/react-query'
import { getSessions, getSession } from '@/lib/api/telemedicine'

export function useTelemedicineSessions() {
  return useQuery({
    queryKey: ['telemedicine', 'sessions'],
    queryFn: getSessions,
  })
}

export function useTelemedicineSession(id: string) {
  return useQuery({
    queryKey: ['telemedicine', id],
    queryFn: () => getSession(id),
    enabled: Boolean(id),
  })
}
