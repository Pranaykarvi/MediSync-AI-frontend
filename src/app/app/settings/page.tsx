'use client'

import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { useQuery, useQueryClient } from '@tanstack/react-query'
import { toast } from 'sonner'
import { getCurrentUser, updateCurrentUser } from '@/lib/api/users'
import { PageHeader } from '@/components/layout/PageHeader'
import { StatusBadge } from '@/components/ui/StatusBadge'
import { MonoValue } from '@/components/ui/MonoValue'
import {
  SettingsSubnav,
  type SettingsSectionId,
} from '@/components/settings/SettingsSubnav'

const cardClass = 'app-surface p-6'
const inputClass = 'app-input'
const labelClass = 'app-label'

function SaveButton({ loading }: { loading?: boolean }) {
  return (
    <div className="mt-6 flex justify-end">
      <button
        type="submit"
        disabled={loading}
        className="btn-primary"
      >
        {loading ? 'Saving…' : 'Save Changes'}
      </button>
    </div>
  )
}

function ProfileSection() {
  const queryClient = useQueryClient()
  const { data: me } = useQuery({ queryKey: ['users', 'me'], queryFn: getCurrentUser })

  const { register, handleSubmit, formState } = useForm({
    defaultValues: {
      fullName: '',
      phone: '',
      licenseNumber: '',
      specialization: '',
      yearsOfExperience: '',
    },
    values: me
      ? {
          fullName: me.name,
          phone: '',
          licenseNumber: '',
          specialization: me.specialty ?? '',
          yearsOfExperience: '',
        }
      : undefined,
  })

  const onSubmit = handleSubmit(async (form) => {
    try {
      await updateCurrentUser({ name: form.fullName, specialty: form.specialization })
      await queryClient.invalidateQueries({ queryKey: ['users'] })
      toast.success('Profile settings saved')
    } catch {
      toast.error('Could not save profile — check your connection')
    }
  })

  return (
    <form onSubmit={onSubmit} className={cardClass}>
      <h2 className="font-display mb-6 text-base font-semibold text-foreground">Profile</h2>
      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label className={labelClass}>Full Name</label>
          <input className={inputClass} {...register('fullName')} />
        </div>
        <div>
          <label className={labelClass}>Phone</label>
          <input className={inputClass} {...register('phone')} />
        </div>
        <div>
          <label className={labelClass}>Medical License</label>
          <input className={inputClass} {...register('licenseNumber')} />
        </div>
        <div>
          <label className={labelClass}>Specialization</label>
          <input className={inputClass} {...register('specialization')} />
        </div>
        <div>
          <label className={labelClass}>Years of Experience</label>
          <input type="number" className={inputClass} {...register('yearsOfExperience')} />
        </div>
      </div>
      <SaveButton loading={formState.isSubmitting} />
    </form>
  )
}

function NotificationsSection() {
  const { register } = useForm({
    defaultValues: {
      criticalEmail: true,
      criticalSms: true,
      pipelineEmail: true,
      pipelineInApp: true,
      digestEmail: true,
    },
  })

  return (
    <div className={cardClass}>
      <h2 className="font-display mb-2 text-base font-semibold text-foreground">Notifications</h2>
      <p className="mb-5 text-xs text-tertiary">
        Notification delivery settings are managed server-side and not yet configurable from this panel.
        Contact your administrator to adjust alert routing.
      </p>
      <div className="space-y-3 opacity-60 pointer-events-none select-none" aria-hidden>
        {(
          [
            ['criticalEmail', 'Critical alerts — Email'],
            ['criticalSms', 'Critical alerts — SMS'],
            ['pipelineEmail', 'Pipeline complete — Email'],
            ['pipelineInApp', 'Pipeline complete — In-app'],
            ['digestEmail', 'Daily digest — Email'],
          ] as const
        ).map(([name, label]) => (
          <label
            key={name}
            className="flex items-center justify-between rounded-lg border border-border-primary bg-surface-secondary px-4 py-3"
          >
            <span className="text-sm text-foreground">{label}</span>
            <input type="checkbox" className="accent-foreground" {...register(name)} />
          </label>
        ))}
      </div>
    </div>
  )
}

const LANGUAGES = ['Hindi', 'English', 'Tamil', 'Telugu', 'Kannada', 'Bengali', 'Marathi']

function LanguageSection() {
  const { register } = useForm({
    defaultValues: { language: 'Hindi' },
  })

  return (
    <div className={cardClass}>
      <h2 className="font-display mb-2 text-base font-semibold text-foreground">Language</h2>
      <p className="mb-5 text-xs text-tertiary">
        Display language selection is not yet persisted — the app renders in English regardless.
        Multi-language support is on the product roadmap.
      </p>
      <div className="grid grid-cols-1 gap-2 sm:grid-cols-2 opacity-60 pointer-events-none select-none" aria-hidden>
        {LANGUAGES.map((lang) => (
          <label
            key={lang}
            className="flex cursor-pointer items-center gap-3 rounded-lg border border-border-primary bg-surface-secondary px-4 py-3 has-[:checked]:border-primary"
          >
            <input
              type="radio"
              value={lang}
              className="accent-foreground"
              {...register('language')}
            />
            <span className="text-sm text-foreground">{lang}</span>
          </label>
        ))}
      </div>
      <p className="mt-4 text-xs text-tertiary">
        Clinical notes are translated to English for AI analysis regardless of display language.
      </p>
    </div>
  )
}

function SpecialtySection() {
  const queryClient = useQueryClient()
  const { data: me } = useQuery({ queryKey: ['users', 'me'], queryFn: getCurrentUser })

  const { register, handleSubmit, formState } = useForm({
    defaultValues: { specialty: 'Internal Medicine', subSpecialty: '', department: '' },
    values: me ? { specialty: me.specialty ?? 'Internal Medicine', subSpecialty: '', department: '' } : undefined,
  })

  const onSubmit = handleSubmit(async (form) => {
    try {
      await updateCurrentUser({ specialty: form.specialty })
      await queryClient.invalidateQueries({ queryKey: ['users'] })
      toast.success('Specialty saved')
    } catch {
      toast.error('Could not save specialty')
    }
  })

  return (
    <form onSubmit={onSubmit} className={cardClass}>
      <h2 className="font-display mb-6 text-base font-semibold text-foreground">Specialty</h2>
      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label className={labelClass}>Primary specialty</label>
          <select className={inputClass} {...register('specialty')}>
            {[
              'Internal Medicine',
              'Cardiology',
              'Neurology',
              'Pediatrics',
              'Emergency Medicine',
            ].map((s) => (
              <option key={s} value={s}>
                {s}
              </option>
            ))}
          </select>
        </div>
        <div>
          <label className={labelClass}>Sub-specialty <span className="text-tertiary">(display only)</span></label>
          <input className={inputClass} placeholder="Optional" {...register('subSpecialty')} />
        </div>
        <div className="sm:col-span-2">
          <label className={labelClass}>Department <span className="text-tertiary">(display only)</span></label>
          <input className={inputClass} {...register('department')} />
        </div>
      </div>
      <SaveButton loading={formState.isSubmitting} />
    </form>
  )
}

function EhrSection() {
  const { register, watch } = useForm({
    defaultValues: {
      fhirUrl: 'https://fhir.apollohospitals.com/r4',
      authMethod: 'bearer',
      bearerToken: '',
    },
  })
  const authMethod = watch('authMethod')

  return (
    <div className={cardClass}>
      <h2 className="font-display mb-2 text-base font-semibold text-foreground">EHR Integration</h2>
      <p className="mb-5 text-xs text-tertiary">
        EHR integration credentials are configured at the organization level by administrators.
        Contact support to update FHIR endpoint or auth settings.
      </p>
      <div className="space-y-4 opacity-60 pointer-events-none select-none" aria-hidden>
        <div>
          <label className={labelClass}>FHIR endpoint URL</label>
          <input className={inputClass} {...register('fhirUrl')} />
        </div>
        <div>
          <label className={labelClass}>Authentication</label>
          <select className={inputClass} {...register('authMethod')}>
            <option value="bearer">Bearer token</option>
            <option value="basic">Basic auth</option>
            <option value="oauth">OAuth 2.0</option>
          </select>
        </div>
        {authMethod === 'bearer' ? (
          <div>
            <label className={labelClass}>Bearer token</label>
            <input type="password" className={inputClass} {...register('bearerToken')} />
          </div>
        ) : null}
        <div className="flex items-center gap-2">
          <StatusBadge label="Connected" variant="success" dot />
          <span className="text-xs text-tertiary">Apollo FHIR R4</span>
        </div>
      </div>
    </div>
  )
}

function AbdmSection() {
  const { register } = useForm({
    defaultValues: {
      hrpId: 'HRP-APOLLO-PALI-001',
      autoConsent: false,
    },
  })

  return (
    <div className={cardClass}>
      <div className="mb-2 flex items-center justify-between">
        <h2 className="font-display text-base font-semibold text-foreground">ABDM</h2>
        <StatusBadge label="Connected" variant="success" dot />
      </div>
      <p className="mb-5 text-xs text-tertiary">
        ABDM configuration is managed at the organization level. Contact your administrator to update HRP credentials or consent settings.
      </p>
      <div className="space-y-4 opacity-60 pointer-events-none select-none" aria-hidden>
        <div>
          <label className={labelClass}>HRP ID</label>
          <input className={inputClass} {...register('hrpId')} />
        </div>
        <label className="flex items-center justify-between rounded-lg border border-border-primary bg-surface-secondary px-4 py-3">
          <span className="text-sm text-foreground">Enable auto-consent for linked records</span>
          <input type="checkbox" className="accent-foreground" {...register('autoConsent')} />
        </label>
      </div>
    </div>
  )
}

function BillingSection() {
  return (
    <div className={`${cardClass} space-y-6`}>
      <div className="flex items-start justify-between gap-4">
        <div>
          <p className="text-xs uppercase tracking-wide text-tertiary">Current plan</p>
          <h2 className="font-display text-lg font-semibold text-foreground">Clinic Plan</h2>
          <p className="mt-1">
            <MonoValue size="2xl" className="font-bold">₹4,999</MonoValue>
            <span className="text-sm font-normal text-tertiary">/month</span>
          </p>
        </div>
        <StatusBadge label="Active" variant="success" dot />
      </div>
      <div className="grid gap-3 sm:grid-cols-2">
        <div className="rounded-lg border border-border-primary bg-surface-secondary px-4 py-3">
          <p className="text-xs text-tertiary">Next billing</p>
          <MonoValue size="sm" className="font-medium">2026-08-01</MonoValue>
        </div>
        <div className="rounded-lg border border-border-primary bg-surface-secondary px-4 py-3">
          <p className="text-xs text-tertiary">Payment method</p>
          <p className="font-medium text-foreground">Visa <MonoValue size="sm">···· 4242</MonoValue></p>
        </div>
      </div>
      <p className="text-xs text-tertiary">
        To update your plan or payment method, contact <span className="text-foreground">billing@medisync.ai</span>.
      </p>
    </div>
  )
}

export default function SettingsPage() {
  const [activeSection, setActiveSection] = useState<SettingsSectionId>('profile')

  function renderSection() {
    switch (activeSection) {
      case 'profile':
        return <ProfileSection />
      case 'notifications':
        return <NotificationsSection />
      case 'language':
        return <LanguageSection />
      case 'specialty':
        return <SpecialtySection />
      case 'ehr':
        return <EhrSection />
      case 'abdm':
        return <AbdmSection />
      case 'billing':
        return <BillingSection />
      default:
        return null
    }
  }

  return (
    <div className="space-y-6">
      <PageHeader
        title="Settings"
        subtitle="Manage your account, integrations, and preferences"
      />

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-[220px_1fr]">
        <SettingsSubnav
          activeSection={activeSection}
          onSectionChange={setActiveSection}
        />

        <div>{renderSection()}</div>
      </div>
    </div>
  )
}
