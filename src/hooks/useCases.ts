'use client'

import { useQuery } from '@tanstack/react-query'
import { getCases, getCase } from '@/lib/api/cases'

export function useCases() {
  return useQuery({
    queryKey: ['cases'],
    queryFn: getCases,
  })
}

export function useCase(id: string) {
  return useQuery({
    queryKey: ['cases', id],
    queryFn: () => getCase(id),
    enabled: Boolean(id),
  })
}
