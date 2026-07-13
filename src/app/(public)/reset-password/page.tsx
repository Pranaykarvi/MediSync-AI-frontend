'use client'

import { useState } from 'react'
import { useSignIn } from '@clerk/nextjs'
import { useRouter } from 'next/navigation'
import { useQueryClient } from '@tanstack/react-query'
import Link from 'next/link'
import { toast } from 'sonner'
import { completePasswordReset } from '@/lib/api/users'
import type { User } from '@/types/user'

type Step = 'email' | 'code' | 'password'

function formatClerkError(err: unknown): string {
  if (err && typeof err === 'object' && 'errors' in err) {
    const errors = (err as { errors?: Array<{ longMessage?: string; message?: string }> }).errors
    return errors?.[0]?.longMessage ?? errors?.[0]?.message ?? 'Something went wrong'
  }
  return err instanceof Error ? err.message : 'Something went wrong'
}

export default function ForgotPasswordPage() {
  const { isLoaded, signIn, setActive } = useSignIn()
  const router = useRouter()
  const queryClient = useQueryClient()

  const [step, setStep] = useState<Step>('email')
  const [email, setEmail] = useState('')
  const [code, setCode] = useState('')
  const [password, setPassword] = useState('')
  const [confirm, setConfirm] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState<string | null>(null)

  async function handleSendCode(e: React.FormEvent) {
    e.preventDefault()
    if (!signIn) return
    setError(null)
    setSubmitting(true)
    try {
      await signIn.create({
        strategy: 'reset_password_email_code',
        identifier: email,
      })
      setStep('code')
    } catch (err) {
      setError(formatClerkError(err))
    } finally {
      setSubmitting(false)
    }
  }

  async function handleVerifyCode(e: React.FormEvent) {
    e.preventDefault()
    if (!signIn) return
    setError(null)
    setSubmitting(true)
    try {
      const result = await signIn.attemptFirstFactor({
        strategy: 'reset_password_email_code',
        code,
      })
      if (result.status === 'needs_new_password') {
        setStep('password')
      } else {
        setError('Unexpected state — please try again')
      }
    } catch (err) {
      setError(formatClerkError(err))
    } finally {
      setSubmitting(false)
    }
  }

  async function handleSetPassword(e: React.FormEvent) {
    e.preventDefault()
    if (!signIn || !setActive) return
    if (password.length < 8) {
      setError('Password must be at least 8 characters')
      return
    }
    if (password !== confirm) {
      setError('Passwords do not match')
      return
    }
    setError(null)
    setSubmitting(true)
    try {
      const result = await signIn.resetPassword({ password })
      if (result.status !== 'complete') {
        setError('Unexpected state from Clerk — please try again')
        return
      }

      // Activate the session first
      await setActive({ session: result.createdSessionId })

      // Clear mustResetPassword flag — idempotent, safe for all users.
      // This must happen BEFORE navigating so AccessGate sees mustResetPassword: false.
      try {
        const updatedUser = await completePasswordReset()
        queryClient.setQueryData<User>(['users', 'me'], updatedUser)
      } catch {
        // If this fails, AccessGate will show /force-reset-password. The user can
        // enter the password they just set to complete the flow there.
        toast.error(
          'Password was reset, but clearing the temporary-password flag failed. ' +
          'On the next screen, enter the password you just set as the "Temporary password".',
          { duration: 8000 }
        )
      }

      toast.success('Password reset successfully')
      router.replace('/app/dashboard')
    } catch (err) {
      setError(formatClerkError(err))
    } finally {
      setSubmitting(false)
    }
  }

  if (!isLoaded) return null

  const stepLabel = step === 'email'
    ? "Enter your email and we'll send a reset code."
    : step === 'code'
    ? `Code sent to ${email}. Enter it below.`
    : 'Create a new password for your account.'

  return (
    <div className="flex min-h-screen items-center justify-center bg-background px-4">
      <div className="w-full max-w-sm rounded-xl border border-border-primary bg-background p-6 shadow-sm">
        <div className="mb-6">
          <h1 className="font-display text-xl font-semibold text-foreground">Reset your password</h1>
          <p className="mt-2 text-sm text-secondary">{stepLabel}</p>
        </div>

        {step === 'email' && (
          <form onSubmit={handleSendCode} className="space-y-4">
            <div>
              <label htmlFor="email" className="app-label">Email address</label>
              <input
                id="email"
                type="email"
                autoComplete="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="app-input"
              />
            </div>
            {error && (
              <p className="rounded-md border border-danger/30 bg-background px-3 py-2 text-sm text-danger" role="alert">
                {error}
              </p>
            )}
            <button type="submit" disabled={submitting} className="btn-primary w-full">
              {submitting ? 'Sending…' : 'Send reset code'}
            </button>
            <p className="text-center text-sm text-secondary">
              <Link href="/sign-in" className="text-foreground hover:underline">
                Back to sign in
              </Link>
            </p>
          </form>
        )}

        {step === 'code' && (
          <form onSubmit={handleVerifyCode} className="space-y-4">
            <div>
              <label htmlFor="code" className="app-label">Reset code</label>
              <input
                id="code"
                type="text"
                inputMode="numeric"
                autoComplete="one-time-code"
                required
                value={code}
                onChange={(e) => setCode(e.target.value)}
                className="app-input"
                placeholder="6-digit code"
              />
            </div>
            {error && (
              <p className="rounded-md border border-danger/30 bg-background px-3 py-2 text-sm text-danger" role="alert">
                {error}
              </p>
            )}
            <button type="submit" disabled={submitting} className="btn-primary w-full">
              {submitting ? 'Verifying…' : 'Verify code'}
            </button>
            <p className="text-center text-sm text-secondary">
              <button
                type="button"
                onClick={() => { setStep('email'); setCode(''); setError(null) }}
                className="text-foreground hover:underline"
              >
                Resend code
              </button>
            </p>
          </form>
        )}

        {step === 'password' && (
          <form onSubmit={handleSetPassword} className="space-y-4">
            <div>
              <label htmlFor="new-password" className="app-label">New password</label>
              <input
                id="new-password"
                type="password"
                autoComplete="new-password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="app-input"
              />
            </div>
            <div>
              <label htmlFor="confirm-password" className="app-label">Confirm password</label>
              <input
                id="confirm-password"
                type="password"
                autoComplete="new-password"
                required
                value={confirm}
                onChange={(e) => setConfirm(e.target.value)}
                className="app-input"
              />
            </div>
            {error && (
              <p className="rounded-md border border-danger/30 bg-background px-3 py-2 text-sm text-danger" role="alert">
                {error}
              </p>
            )}
            <button type="submit" disabled={submitting} className="btn-primary w-full">
              {submitting ? 'Saving…' : 'Set new password'}
            </button>
          </form>
        )}
      </div>
    </div>
  )
}
