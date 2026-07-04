import type { Metadata } from 'next'
import Link from 'next/link'
import { AgentPulseRing } from '@/components/clinical/agent-pulse-ring'
import { ClerkSignUp } from '@/components/auth/clerk-sign-up'

export const metadata: Metadata = {
  title: 'Sign Up',
}

const hasClerk = Boolean(process.env.NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY)

function DevSignUp() {
  return (
    <div className="w-full max-w-sm rounded-modal border border-border bg-bg-surface p-6 shadow-elevated">
      <h1 className="text-xl font-semibold text-text-primary mb-1">Request access</h1>
      <p className="text-sm text-text-secondary mb-6">
        Clerk keys are not configured. Use development access to explore the clinical workspace.
      </p>
      <Link
        href="/app/dashboard"
        aria-label="Continue to dashboard in development mode"
        className="flex h-10 w-full items-center justify-center rounded-compact bg-primary text-sm font-medium text-text-primary hover:bg-primary-hover transition-colors"
      >
        Continue to Dashboard
      </Link>
      <p className="mt-4 text-center text-xs text-text-muted">
        Already have an account?{' '}
        <Link href="/sign-in" className="text-primary hover:underline">
          Sign in
        </Link>
      </p>
    </div>
  )
}

export default function SignUpPage() {
  return (
    <div className="min-h-screen flex">
      <div className="hidden lg:flex flex-col justify-between w-[480px] shrink-0 bg-bg-surface border-r border-border p-10">
        <div>
          <div className="flex items-center gap-2.5 mb-12">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary">
              <span className="text-sm font-bold text-text-primary">M</span>
            </div>
            <span className="text-lg font-semibold text-text-primary">MediSync AI</span>
          </div>

          <h2 className="text-3xl font-bold text-text-primary mb-4 leading-tight">
            Join the clinical<br />intelligence network.
          </h2>
          <p className="text-text-secondary text-base leading-relaxed">
            From rural PHCs to urban multi-specialty hospitals — request access and start using multi-agent clinical decision support.
          </p>
        </div>

        <div className="flex flex-col items-center">
          <AgentPulseRing size="lg" />
        </div>

        <div className="flex gap-6 text-xs text-text-muted">
          <span>Free for Rural PHCs</span>
          <span>ABDM Ready</span>
          <span>NLEM Integrated</span>
        </div>
      </div>

      <div className="flex flex-1 items-center justify-center p-6 bg-bg-base">
        <div className="w-full max-w-sm">
          <div className="mb-8 lg:hidden text-center">
            <div className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-primary mb-3">
              <span className="text-lg font-bold text-text-primary">M</span>
            </div>
            <p className="text-sm text-text-secondary">MediSync AI Clinical Platform</p>
          </div>
          {hasClerk ? <ClerkSignUp /> : <DevSignUp />}
        </div>
      </div>
    </div>
  )
}
