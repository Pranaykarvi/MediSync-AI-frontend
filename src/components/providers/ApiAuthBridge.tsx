'use client'

import { useEffect } from 'react'
import { useAuth } from '@clerk/nextjs'
import { setApiTokenGetter } from '@/lib/api/auth'

function ApiAuthBridgeWithClerk() {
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

export function ApiAuthBridge() {
  if (!process.env.NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY) return null
  return <ApiAuthBridgeWithClerk />
}
