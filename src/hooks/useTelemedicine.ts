'use client'

import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { getSessions, getSession, createSession } from '@/lib/api/telemedicine'
import type { TelemedicineSession } from '@/types/telemedicine'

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

export function useCreateTelemedicineSession() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (payload: Partial<TelemedicineSession>) => createSession(payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['telemedicine', 'sessions'] })
    },
  })
}
