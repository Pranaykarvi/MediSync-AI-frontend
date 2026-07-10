import type { Metadata } from 'next'
import Link from 'next/link'
import { AgentPulseRing } from '@/components/clinical/agent-pulse-ring'
import { ClerkSignIn } from '@/components/auth/clerk-sign-in'

export const metadata: Metadata = {
  title: 'Sign In',
}

const hasClerk = Boolean(process.env.NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY)

function DevSignIn() {
  return (
    <div className="w-full max-w-sm rounded-modal border border-border-primary bg-background p-6 shadow-sm">
      <h1 className="font-display text-xl font-semibold text-foreground mb-1">Sign in</h1>
      <p className="text-sm text-secondary mb-6">
        Clerk keys are not configured. Use development access to explore the clinical workspace.
      </p>
      <Link
        href="/app/dashboard"
        aria-label="Continue to dashboard in development mode"
        className="flex h-10 w-full items-center justify-center btn-primary transition-colors"
      >
        Continue to Dashboard
      </Link>
      <p className="mt-4 text-center text-xs text-tertiary">
        Set <span className="text-secondary">NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY</span> in{' '}
        <span className="text-secondary">.env.local</span> to enable Clerk auth.
      </p>
    </div>
  )
}

export default function SignInPage() {
  return (
    <div className="min-h-screen flex">
      <div className="hidden lg:flex flex-col justify-between w-[480px] shrink-0 bg-background border-r border-border-primary p-10">
        <div>
          <div className="flex items-center gap-2.5 mb-12">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-foreground">
              <span className="text-sm font-bold text-foreground">M</span>
            </div>
            <span className="text-lg font-semibold text-foreground">MediSync AI</span>
          </div>

          <h2 className="text-3xl font-bold text-foreground mb-4 leading-tight">
            Clinical intelligence<br />for every doctor,<br />everywhere.
          </h2>
          <p className="text-secondary text-base leading-relaxed">
            Multi-agent AI that assists rural PHCs to urban multi-specialty hospitals across India with differential diagnosis, drug safety, and evidence-based clinical decisions.
          </p>
        </div>

        <div className="flex flex-col items-center">
          <AgentPulseRing size="lg" />
          <p className="mt-5 text-sm font-medium text-secondary text-center">
            8 specialized AI agents working in parallel
          </p>
        </div>

        <div className="flex flex-wrap gap-x-5 gap-y-2">
          {['ABDM Compliant', 'FHIR R4', '12 Languages', 'Offline-First'].map((label) => (
            <span
              key={label}
              className="inline-flex items-center gap-1.5 text-xs font-medium text-secondary"
            >
              <span className="h-1 w-1 rounded-full bg-foreground" aria-hidden />
              {label}
            </span>
          ))}
        </div>
      </div>

      <div className="flex flex-1 items-center justify-center p-6 bg-background">
        <div className="w-full max-w-sm">
          <div className="mb-8 lg:hidden text-center">
            <div className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-foreground mb-3">
              <span className="text-lg font-bold text-foreground">M</span>
            </div>
            <p className="text-sm text-secondary">MediSync AI Clinical Platform</p>
          </div>
          {hasClerk ? <ClerkSignIn /> : <DevSignIn />}
        </div>
      </div>
    </div>
  )
}
