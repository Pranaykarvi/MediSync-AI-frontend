'use client'

import { SignIn } from '@clerk/nextjs'

export function ClerkSignIn() {
  return (
    <SignIn
      forceRedirectUrl="/app/dashboard"
      fallbackRedirectUrl="/app/dashboard"
      appearance={{
        elements: {
          rootBox: 'w-full',
          card: 'bg-background border border-border-primary shadow-sm rounded-2xl',
          headerTitle: 'text-foreground font-semibold',
          headerSubtitle: 'text-secondary',
          formFieldLabel: 'text-secondary text-sm',
          formFieldInput:
            'bg-background border-border-primary text-foreground focus:border-foreground rounded-md',
          formButtonPrimary:
            'bg-foreground hover:opacity-90 text-background font-medium rounded-md',
          // Invite-only: hide Clerk's "Don't have an account? Sign up" footer
          footerAction: 'hidden',
          identityPreviewText: 'text-foreground',
          identityPreviewEditButton: 'text-foreground',
          dividerLine: 'bg-border-secondary',
          dividerText: 'text-tertiary',
          socialButtonsBlockButton:
            'bg-background border-border-primary text-foreground hover:bg-surface-secondary',
          socialButtonsBlockButtonText: 'text-foreground',
        },
      }}
    />
  )
}
