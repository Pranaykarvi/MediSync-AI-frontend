'use client'

import { useState } from 'react'
import Link from 'next/link'
import axios from 'axios'
import { toast } from 'sonner'
import { ArrowLeft, Brain, Check } from 'lucide-react'
import { submitDemoRequest } from '@/lib/api/public'
import type { DemoRequestPayload } from '@/types/user'

const TIERS: { value: NonNullable<DemoRequestPayload['tierInterest']>; label: string }[] = [
  { value: 'rural', label: 'Rural / PHC' },
  { value: 'semi-urban', label: 'Semi-urban / District' },
  { value: 'urban', label: 'Urban / Multi-specialty' },
]

function apiErrorMessage(err: unknown, fallback: string): string {
  if (axios.isAxiosError(err)) {
    const data = err.response?.data as { error?: string; message?: string } | undefined
    return data?.error || data?.message || fallback
  }
  return fallback
}

export default function RequestDemoPage() {
  const [form, setForm] = useState({
    hospitalName: '',
    contactName: '',
    contactEmail: '',
    contactPhone: '',
    tierInterest: '' as '' | NonNullable<DemoRequestPayload['tierInterest']>,
    message: '',
    website: '', // honeypot — humans never see/fill this
  })
  const [submitting, setSubmitting] = useState(false)
  const [submitted, setSubmitted] = useState(false)

  function set<K extends keyof typeof form>(key: K, value: (typeof form)[K]) {
    setForm((prev) => ({ ...prev, [key]: value }))
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    if (form.hospitalName.trim().length < 2) return toast.error('Enter your hospital / clinic name')
    if (form.contactName.trim().length < 2) return toast.error('Enter a contact name')
    if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(form.contactEmail)) return toast.error('Enter a valid email')

    setSubmitting(true)
    try {
      const payload: DemoRequestPayload = {
        hospitalName: form.hospitalName.trim(),
        contactName: form.contactName.trim(),
        contactEmail: form.contactEmail.trim(),
        contactPhone: form.contactPhone.trim() || undefined,
        tierInterest: form.tierInterest || undefined,
        message: form.message.trim() || undefined,
        website: form.website || undefined,
      }
      await submitDemoRequest(payload)
      setSubmitted(true)
      toast.success('Demo request received — our team will reach out shortly.')
    } catch (err) {
      toast.error(apiErrorMessage(err, 'Could not submit your request. Please try again.'))
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div className="min-h-screen bg-background text-foreground">
      <nav className="sticky top-0 z-50 flex items-center justify-between border-b border-border-secondary bg-background px-6 h-14">
        <Link href="/" className="flex items-center gap-2">
          <Brain className="h-5 w-5 text-primary" aria-hidden />
          <span className="font-bold">MediSync AI</span>
        </Link>
        <Link href="/" className="inline-flex items-center gap-1.5 text-sm text-tertiary hover:text-foreground transition-colors">
          <ArrowLeft className="h-3.5 w-3.5" aria-hidden />
          Back to home
        </Link>
      </nav>

      <main className="mx-auto max-w-xl px-4 py-10">
        {submitted ? (
          <div className="card p-8 text-center">
            <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-full border border-success/40">
              <Check className="h-6 w-6 text-success" aria-hidden />
            </div>
            <h1 className="font-display text-2xl font-bold text-foreground">Request received</h1>
            <p className="mt-2 text-sm text-secondary">
              Thanks, {form.contactName.split(' ')[0] || 'there'}. Our team will contact you at{' '}
              <span className="text-foreground">{form.contactEmail}</span> to schedule your MediSync AI demo.
            </p>
            <Link href="/" className="btn-primary mt-6 inline-flex">Back to home</Link>
          </div>
        ) : (
          <>
            <div className="mb-6">
              <h1 className="font-display text-3xl font-bold tracking-tight text-foreground">Request a Demo</h1>
              <p className="mt-2 text-sm text-secondary">
                Tell us about your facility and we’ll set up a walkthrough on your real cases. No credit card, no commitment.
              </p>
            </div>

            <form onSubmit={handleSubmit} className="card space-y-4 p-6">
              <div>
                <label className="app-label" htmlFor="hospitalName">Hospital / Clinic name *</label>
                <input id="hospitalName" className="app-input" value={form.hospitalName}
                  onChange={(e) => set('hospitalName', e.target.value)} placeholder="Apollo District Hospital" required />
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="app-label" htmlFor="contactName">Contact name *</label>
                  <input id="contactName" className="app-input" value={form.contactName}
                    onChange={(e) => set('contactName', e.target.value)} placeholder="Dr. Priya Shah" required />
                </div>
                <div>
                  <label className="app-label" htmlFor="contactEmail">Work email *</label>
                  <input id="contactEmail" type="email" className="app-input" value={form.contactEmail}
                    onChange={(e) => set('contactEmail', e.target.value)} placeholder="admin@hospital.in" required />
                </div>
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="app-label" htmlFor="contactPhone">Phone (optional)</label>
                  <input id="contactPhone" className="app-input" value={form.contactPhone}
                    onChange={(e) => set('contactPhone', e.target.value)} placeholder="+91 98765 43210" />
                </div>
                <div>
                  <label className="app-label" htmlFor="tierInterest">Facility type (optional)</label>
                  <select id="tierInterest" className="app-select" value={form.tierInterest}
                    onChange={(e) => set('tierInterest', e.target.value as typeof form.tierInterest)}>
                    <option value="">Select…</option>
                    {TIERS.map((t) => <option key={t.value} value={t.value}>{t.label}</option>)}
                  </select>
                </div>
              </div>

              <div>
                <label className="app-label" htmlFor="message">Anything specific? (optional)</label>
                <textarea id="message" className="app-input min-h-24" value={form.message}
                  onChange={(e) => set('message', e.target.value)}
                  placeholder="e.g. we handle ~200 OPD cases/day and want to trial the diagnosis pipeline." />
              </div>

              {/* Honeypot — hidden from users; bots that fill it are silently dropped server-side */}
              <input type="text" tabIndex={-1} autoComplete="off" aria-hidden className="hidden"
                value={form.website} onChange={(e) => set('website', e.target.value)} />

              <button type="submit" className="btn-primary w-full" disabled={submitting}>
                {submitting ? 'Submitting…' : 'Request Demo'}
              </button>
            </form>
          </>
        )}
      </main>
    </div>
  )
}
