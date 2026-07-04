'use client'

import { useEffect } from 'react'
import { useQuery } from '@tanstack/react-query'
import { getAlerts } from '@/lib/api/alerts'
import { useAlertStore } from '@/store/useAlertStore'

export function useAlerts(severity?: string) {
  const setAlerts = useAlertStore((s) => s.setAlerts)

  const query = useQuery({
    queryKey: ['alerts', severity ?? 'all'],
    queryFn: () => getAlerts(severity),
  })

  useEffect(() => {
    if (query.data) setAlerts(query.data)
  }, [query.data, setAlerts])

  return query
}
