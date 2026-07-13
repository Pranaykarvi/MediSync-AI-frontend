'use client'

import { useEffect } from 'react'
import { usePathname, useRouter } from 'next/navigation'
import { useUser } from '@clerk/nextjs'
import { useCurrentUser } from '@/hooks/useCurrentUser'
import { canAccessRoute } from '@/lib/permissions'
import { LoadingSkeleton } from '@/components/ui/LoadingSkeleton'

const EXEMPT_PATHS = ['/force-reset-password']

function AccessGateWithClerk({ children }: { children: React.ReactNode }) {
  const router = useRouter()
  const pathname = usePathname()
  const { isLoaded: clerkLoaded, user } = useUser()
  const { data: currentUser, isLoading } = useCurrentUser()

  const mustResetFromClerk = Boolean(user?.publicMetadata?.mustResetPassword)
  const mustResetFromApi = Boolean(currentUser?.mustResetPassword)
  const mustReset =
    currentUser !== undefined ? mustResetFromApi : mustResetFromClerk

  useEffect(() => {
    if (!clerkLoaded || isLoading) return

    if (mustReset && !EXEMPT_PATHS.some((p) => pathname.startsWith(p))) {
      router.replace('/force-reset-password')
      return
    }

    if (!mustReset && pathname.startsWith('/force-reset-password')) {
      router.replace('/app/dashboard')
      return
    }

    if (currentUser?.role && !canAccessRoute(currentUser.role, pathname)) {
      router.replace('/app/dashboard')
    }
  }, [clerkLoaded, isLoading, mustReset, pathname, router, currentUser?.role])

  if (!clerkLoaded || isLoading) {
    return <LoadingSkeleton variant="page" />
  }

  if (mustReset && !EXEMPT_PATHS.some((p) => pathname.startsWith(p))) {
    return <LoadingSkeleton variant="page" />
  }

  return <>{children}</>
}

export function AccessGate({ children }: { children: React.ReactNode }) {
  if (!process.env.NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY) {
    return <>{children}</>
  }
  return <AccessGateWithClerk>{children}</AccessGateWithClerk>
}
