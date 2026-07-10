'use client'

import { useState } from 'react'
import { toast } from 'sonner'
import { submitDemoRequest } from '@/lib/api/public'

export function DemoRequestForm() {
  const [submitted, setSubmitted] = useState(false)
  const [submitting, setSubmitting] = useState(false)
  const [form, setForm] = useState({
    hospitalName: '',
    contactName: '',
    contactEmail: '',
    contactPhone: '',
    tierInterest: 'urban' as 'rural' | 'semi-urban' | 'urban',
    message: '',
    website: '',
  })

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setSubmitting(true)
    try {
      await submitDemoRequest({
        hospitalName: form.hospitalName,
        contactName: form.contactName,
        contactEmail: form.contactEmail,
        contactPhone: form.contactPhone || undefined,
        tierInterest: form.tierInterest,
        message: form.message || undefined,
        website: form.website,
      })
      setSubmitted(true)
    } catch {
      toast.error('Could not submit your request. Please try again.')
    } finally {
      setSubmitting(false)
    }
  }

  if (submitted) {
    return (
      <div className="rounded-xl border border-border-primary bg-background p-8 text-center">
        <h3 className="font-display text-xl font-semibold text-foreground">Request received</h3>
        <p className="mt-2 text-sm text-secondary">
          Our team will review your hospital&apos;s application and contact you at{' '}
          <strong>{form.contactEmail}</strong> within 2 business days.
        </p>
      </div>
    )
  }

  return (
    <form onSubmit={handleSubmit} className="rounded-xl border border-border-primary bg-background p-6 space-y-4">
      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label className="app-label" htmlFor="hospitalName">Hospital name</label>
          <input
            id="hospitalName"
            className="app-input"
            value={form.hospitalName}
            onChange={(e) => setForm((f) => ({ ...f, hospitalName: e.target.value }))}
            required
          />
        </div>
        <div>
          <label className="app-label" htmlFor="contactName">Contact name</label>
          <input
            id="contactName"
            className="app-input"
            value={form.contactName}
            onChange={(e) => setForm((f) => ({ ...f, contactName: e.target.value }))}
            required
          />
        </div>
        <div>
          <label className="app-label" htmlFor="contactEmail">Work email</label>
          <input
            id="contactEmail"
            type="email"
            className="app-input"
            value={form.contactEmail}
            onChange={(e) => setForm((f) => ({ ...f, contactEmail: e.target.value }))}
            required
          />
        </div>
        <div>
          <label className="app-label" htmlFor="contactPhone">Phone (optional)</label>
          <input
            id="contactPhone"
            className="app-input"
            value={form.contactPhone}
            onChange={(e) => setForm((f) => ({ ...f, contactPhone: e.target.value }))}
          />
        </div>
      </div>

      <div>
        <label className="app-label" htmlFor="tierInterest">Facility tier</label>
        <select
          id="tierInterest"
          className="app-input"
          value={form.tierInterest}
          onChange={(e) =>
            setForm((f) => ({
              ...f,
              tierInterest: e.target.value as 'rural' | 'semi-urban' | 'urban',
            }))
          }
        >
          <option value="rural">Rural PHC</option>
          <option value="semi-urban">District / Semi-urban</option>
          <option value="urban">Urban multi-specialty</option>
        </select>
      </div>

      <div>
        <label className="app-label" htmlFor="message">Message (optional)</label>
        <textarea
          id="message"
          rows={3}
          className="app-input min-h-[88px] py-2"
          value={form.message}
          onChange={(e) => setForm((f) => ({ ...f, message: e.target.value }))}
        />
      </div>

      {/* Honeypot — hidden from users */}
      <input
        type="text"
        name="website"
        value={form.website}
        onChange={(e) => setForm((f) => ({ ...f, website: e.target.value }))}
        className="hidden"
        tabIndex={-1}
        autoComplete="off"
        aria-hidden
      />

      <button type="submit" className="btn-primary" disabled={submitting}>
        {submitting ? 'Submitting…' : 'Request a demo'}
      </button>
    </form>
  )
}
