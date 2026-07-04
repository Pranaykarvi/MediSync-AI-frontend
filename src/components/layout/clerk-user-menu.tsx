'use client'

import { UserButton } from '@clerk/nextjs'

export function ClerkUserMenu() {
  return (
    <UserButton
      appearance={{
        elements: {
          avatarBox: 'h-7 w-7',
        },
      }}
    />
  )
}
