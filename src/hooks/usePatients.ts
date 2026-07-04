'use client'

import { useQuery } from '@tanstack/react-query'
import { getPatients, getPatient } from '@/lib/api/patients'

export function usePatients(search?: string) {
  return useQuery({
    queryKey: ['patients', search ?? ''],
    queryFn: () => getPatients(search),
  })
}

export function usePatient(id: string) {
  return useQuery({
    queryKey: ['patients', id],
    queryFn: () => getPatient(id),
    enabled: Boolean(id),
  })
}
