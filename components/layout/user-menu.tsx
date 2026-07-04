'use client'

import dynamic from 'next/dynamic'
import { User } from 'lucide-react'

const hasClerk = Boolean(process.env.NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY)

const ClerkUserMenu = dynamic(
  () => import('@/components/layout/clerk-user-menu').then((m) => m.ClerkUserMenu),
  {
    ssr: false,
    loading: () => <FallbackAvatar />,
  }
)

function FallbackAvatar() {
  return (
    <div
      className="flex h-7 w-7 items-center justify-center rounded-full bg-[var(--color-primary-glow)] text-[var(--color-primary)]"
      aria-label="User account"
    >
      <User className="h-4 w-4" aria-hidden />
    </div>
  )
}

export function UserMenu() {
  if (!hasClerk) return <FallbackAvatar />
  return <ClerkUserMenu />
}
