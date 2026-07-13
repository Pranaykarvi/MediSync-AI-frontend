'use client'

import Link from 'next/link'
import { SignIn } from '@clerk/nextjs'

export function ClerkSignIn() {
  return (
    <div>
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
            // Route forgot-password through our custom page so completePasswordReset()
            // is called synchronously before redirecting — avoiding the /force-reset-password bounce.
            // Must use a CSS object (inline style) so it overrides Clerk's own stylesheet.
            formFieldAction__password: { display: 'none' },
          },
        }}
      />
      <p className="mt-3 text-center text-sm text-secondary">
        <Link href="/reset-password" className="text-foreground hover:underline">
          Forgot password?
        </Link>
      </p>
    </div>
  )
}
