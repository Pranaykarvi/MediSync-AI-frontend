'use client'

import { useEffect, useState } from 'react'
import { useUser } from '@clerk/nextjs'
import { useRouter } from 'next/navigation'
import { toast } from 'sonner'
import axios from 'axios'
import { completePasswordReset } from '@/lib/api/users'
import { useQueryClient } from '@tanstack/react-query'

function formatResetError(err: unknown): string {
  if (axios.isAxiosError(err)) {
    const data = err.response?.data as { error?: string; message?: string } | undefined
    return data?.message || data?.error || err.message || 'Backend password-reset call failed'
  }
  if (err && typeof err === 'object' && 'errors' in err) {
    const clerkErrors = (err as { errors?: Array<{ longMessage?: string; message?: string }> }).errors
    const first = clerkErrors?.[0]
    if (first?.longMessage || first?.message) {
      return first.longMessage || first.message || 'Password update failed'
    }
  }
  if (err instanceof Error && err.message) return err.message
  return 'Failed to update password'
}

export default function ForceResetPasswordPage() {
  const { user, isLoaded } = useUser()
  const router = useRouter()
  const queryClient = useQueryClient()
  const [currentPassword, setCurrentPassword] = useState('')
  const [newPassword, setNewPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const [formError, setFormError] = useState<string | null>(null)

  // If flags are already clear (e.g. reset succeeded but AccessGate bounced us), leave this page.
  useEffect(() => {
    if (!isLoaded || !user) return
    if (user.publicMetadata?.mustResetPassword) return
    router.replace('/app/dashboard')
  }, [isLoaded, user, router])

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    if (!user) return

    setFormError(null)

    if (newPassword.length < 8) {
      const msg = 'Password must be at least 8 characters'
      setFormError(msg)
      toast.error(msg)
      return
    }
    if (newPassword !== confirmPassword) {
      const msg = 'Passwords do not match'
      setFormError(msg)
      toast.error(msg)
      return
    }

    setSubmitting(true)
    try {
      // 1) Clerk password update
      try {
        await user.updatePassword({ currentPassword, newPassword })
      } catch (clerkErr) {
        const msg = formatResetError(clerkErr)
        console.error('[force-reset] user.updatePassword failed', clerkErr)
        setFormError(msg)
        toast.error(msg)
        return
      }

      // 2) Backend clears organization_members + Clerk publicMetadata
      let updatedUser
      try {
        updatedUser = await completePasswordReset()
      } catch (apiErr) {
        const msg = formatResetError(apiErr)
        console.error('[force-reset] complete-password-reset failed', apiErr)
        setFormError(
          `Password was changed in Clerk, but clearing the reset flag failed: ${msg}. Refresh and try again, or contact support.`
        )
        toast.error(msg)
        return
      }

      if (updatedUser.mustResetPassword) {
        const msg = 'Server still reports mustResetPassword=true after reset — not redirecting'
        console.error('[force-reset]', msg, updatedUser)
        setFormError(msg)
        toast.error(msg)
        return
      }

      queryClient.setQueryData(['users', 'me'], updatedUser)
      await queryClient.invalidateQueries({ queryKey: ['users', 'me'] })

      let reloaded = await user.reload()
      if (reloaded.publicMetadata?.mustResetPassword) {
        reloaded = await user.reload()
      }
      if (reloaded.publicMetadata?.mustResetPassword) {
        const msg =
          'Password updated, but Clerk still shows mustResetPassword. Open /app/dashboard — the server flag is already cleared.'
        console.error('[force-reset] Clerk metadata still true after reload', reloaded.publicMetadata)
        // Still redirect: AccessGate now trusts /users/me (setQueryData) over lagging Clerk context
        toast.success('Password updated')
        router.replace('/app/dashboard')
        return
      }

      // 3) Redirect only after both flags are confirmed clear
      toast.success('Password updated successfully')
      router.replace('/app/dashboard')
    } catch (err) {
      const msg = formatResetError(err)
      console.error('[force-reset] unexpected error', err)
      setFormError(msg)
      toast.error(msg)
    } finally {
      setSubmitting(false)
    }
  }

  if (!isLoaded) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-background">
        <p className="text-sm text-secondary">Loading…</p>
      </div>
    )
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-background px-4">
      <div className="w-full max-w-sm rounded-xl border border-border-primary bg-background p-6 shadow-sm">
        <h1 className="font-display text-xl font-semibold text-foreground">Set your password</h1>
        <p className="mt-2 text-sm text-secondary">
          For security, you must choose a new password before accessing MediSync AI.
        </p>

        <form onSubmit={handleSubmit} className="mt-6 space-y-4">
          <div>
            <label htmlFor="current" className="app-label">Temporary password</label>
            <input
              id="current"
              type="password"
              autoComplete="current-password"
              value={currentPassword}
              onChange={(e) => setCurrentPassword(e.target.value)}
              className="app-input"
              required
            />
          </div>
          <div>
            <label htmlFor="new" className="app-label">New password</label>
            <input
              id="new"
              type="password"
              autoComplete="new-password"
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
              className="app-input"
              required
            />
          </div>
          <div>
            <label htmlFor="confirm" className="app-label">Confirm new password</label>
            <input
              id="confirm"
              type="password"
              autoComplete="new-password"
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              className="app-input"
              required
            />
          </div>
          {formError && (
            <p className="rounded-md border border-danger/30 bg-background px-3 py-2 text-sm text-danger" role="alert">
              {formError}
            </p>
          )}
          <button type="submit" className="btn-primary w-full" disabled={submitting}>
            {submitting ? 'Updating…' : 'Update password & continue'}
          </button>
        </form>
      </div>
    </div>
  )
}
