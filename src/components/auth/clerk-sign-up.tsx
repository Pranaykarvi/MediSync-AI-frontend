'use client'

import { SignUp } from '@clerk/nextjs'

export function ClerkSignUp() {
  return (
    <SignUp
      forceRedirectUrl="/app/dashboard"
      fallbackRedirectUrl="/app/dashboard"
      signInForceRedirectUrl="/app/dashboard"
      signInFallbackRedirectUrl="/app/dashboard"
      appearance={{
        elements: {
          rootBox: 'w-full',
          card: 'bg-[var(--color-bg-surface)] border border-[var(--color-border)] shadow-[var(--shadow-elevated)] rounded-2xl',
          headerTitle: 'text-[var(--color-text-primary)] font-semibold',
          headerSubtitle: 'text-[var(--color-text-secondary)]',
          formFieldLabel: 'text-[var(--color-text-secondary)] text-sm',
          formFieldInput:
            'bg-[var(--color-bg-elevated)] border-[var(--color-border)] text-[var(--color-text-primary)] focus:border-[var(--color-primary)] rounded-md',
          formButtonPrimary:
            'bg-[var(--color-primary)] hover:bg-[var(--color-primary-hover)] text-[var(--color-text-inverse)] font-medium rounded-md',
          footerActionLink: 'text-[var(--color-primary)] hover:text-[var(--color-primary-hover)]',
          identityPreviewText: 'text-[var(--color-text-primary)]',
          identityPreviewEditButton: 'text-[var(--color-primary)]',
          dividerLine: 'bg-[var(--color-border)]',
          dividerText: 'text-[var(--color-text-muted)]',
          socialButtonsBlockButton:
            'bg-[var(--color-bg-elevated)] border-[var(--color-border)] text-[var(--color-text-primary)] hover:bg-[var(--color-border-muted)]',
          socialButtonsBlockButtonText: 'text-[var(--color-text-primary)]',
        },
      }}
    />
  )
}
