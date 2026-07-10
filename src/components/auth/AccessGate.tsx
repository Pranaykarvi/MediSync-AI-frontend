'use client'

import { useEffect } from 'react'
import { usePathname, useRouter } from 'next/navigation'
import { useUser } from '@clerk/nextjs'
import { useCurrentUser } from '@/hooks/useCurrentUser'
import { canAccessRoute } from '@/lib/permissions'
import { LoadingSkeleton } from '@/components/ui/LoadingSkeleton'

const EXEMPT_PATHS = ['/force-reset-password']

export function AccessGate({ children }: { children: React.ReactNode }) {
  const router = useRouter()
  const pathname = usePathname()
  const { isLoaded: clerkLoaded, user } = useUser()
  const { data: currentUser, isLoading } = useCurrentUser()

  const mustResetFromClerk = Boolean(user?.publicMetadata?.mustResetPassword)
  const mustResetFromApi = Boolean(currentUser?.mustResetPassword)
  // Prefer /users/me once loaded — complete-password-reset updates the DB and we
  // setQueryData before redirect. Clerk's useUser() context can lag one tick after
  // user.reload(), which previously bounced the user straight back to this page.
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
