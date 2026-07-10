'use client'

import { useEffect } from 'react'
import { useAuth } from '@clerk/nextjs'
import { setApiTokenGetter } from '@/lib/api/auth'

export function ApiAuthBridge() {
  const { getToken, isLoaded } = useAuth()

  useEffect(() => {
    if (!isLoaded) return
    setApiTokenGetter(async () => {
      try {
        return await getToken()
      } catch {
        return null
      }
    })
  }, [getToken, isLoaded])

  return null
}
