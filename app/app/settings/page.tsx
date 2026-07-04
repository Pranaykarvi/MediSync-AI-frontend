'use client'

import { useState, useEffect } from 'react'
import { PageHeader } from '@/components/layout/page-header'
import { StatusBadge } from '@/components/ui/status-badge'
import {
  User,
  Bell,
  Globe,
  Stethoscope,
  Database,
  Shield,
  Key,
  CreditCard,
  Upload,
  Copy,
  X,
  ChevronDown,
} from 'lucide-react'

// ─── Types ────────────────────────────────────────────────────────────────────

type TabId =
  | 'profile'
  | 'notifications'
  | 'language'
  | 'specialty'
  | 'ehr'
  | 'abdm'
  | 'apikeys'
  | 'billing'

type NotificationToggles = Record<string, Record<string, boolean>>

type EhrConnectionStatus = 'idle' | 'testing' | 'connected'

// ─── Shared UI ────────────────────────────────────────────────────────────────

const inputClass =
  'w-full rounded-md border border-[var(--color-border)] bg-[var(--color-bg-elevated)] px-3 py-2 text-sm text-[var(--color-text-primary)] focus:outline-none focus:ring-1 focus:ring-[var(--color-primary)]'

const cardClass =
  'rounded-xl border border-[var(--color-border)] bg-[var(--color-bg-surface)] p-6'

const labelClass = 'block text-sm font-medium text-[var(--color-text-secondary)] mb-1'

function SectionLabel({ children }: { children: React.ReactNode }) {
  return <label className={labelClass}>{children}</label>
}

function Toggle({
  checked,
  onChange,
}: {
  checked: boolean
  onChange: (v: boolean) => void
}) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      onClick={() => onChange(!checked)}
      className={`relative inline-flex h-5 w-9 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 focus:outline-none focus:ring-2 focus:ring-[var(--color-primary)] focus:ring-offset-2 focus:ring-offset-[var(--color-bg-surface)] ${
        checked ? 'bg-[var(--color-primary)]' : 'bg-[var(--color-bg-elevated)] border border-[var(--color-border)]'
      }`}
    >
      <span
        className={`pointer-events-none inline-block h-4 w-4 transform rounded-full bg-white shadow ring-0 transition duration-200 ${
          checked ? 'translate-x-4' : 'translate-x-0'
        }`}
      />
    </button>
  )
}

// ─── Tab: Profile ─────────────────────────────────────────────────────────────

function ProfileTab() {
  const [form, setForm] = useState({
    fullName: 'Dr. Vikram Anand',
    email: 'vikram@apollohospitals.com',
    phone: '+91 98765 43210',
    licenseNumber: 'MH-2018-DR-04521',
    specialization: 'Internal Medicine',
    yearsOfExperience: '12',
  })

  function handleChange(field: keyof typeof form, value: string) {
    setForm((prev) => ({ ...prev, [field]: value }))
  }

  return (
    <div className="space-y-6">
      <div className={cardClass}>
        <h2 className="text-base font-semibold text-[var(--color-text-primary)] mb-5">
          Personal Information
        </h2>

        {/* Photo upload */}
        <div className="flex items-center gap-5 mb-6">
          <div className="h-20 w-20 rounded-xl bg-[var(--color-bg-elevated)] border border-[var(--color-border)] flex items-center justify-center shrink-0">
            <User className="h-8 w-8 text-[var(--color-text-muted)]" />
          </div>
          <div>
            <p className="text-sm font-medium text-[var(--color-text-primary)] mb-1">
              Profile Photo
            </p>
            <p className="text-xs text-[var(--color-text-muted)] mb-3">
              JPG, PNG or GIF. Max 2MB.
            </p>
            <button
              type="button"
              className="inline-flex items-center gap-2 rounded-md border border-[var(--color-border)] bg-[var(--color-bg-elevated)] px-3 py-1.5 text-xs font-medium text-[var(--color-text-secondary)] hover:text-[var(--color-text-primary)] transition-colors"
            >
              <Upload className="h-3.5 w-3.5" />
              Upload Photo
            </button>
          </div>
        </div>

        {/* Form grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <SectionLabel>Full Name</SectionLabel>
            <input
              className={inputClass}
              value={form.fullName}
              onChange={(e) => handleChange('fullName', e.target.value)}
            />
          </div>
          <div>
            <SectionLabel>Email Address</SectionLabel>
            <input
              className={`${inputClass} opacity-60 cursor-not-allowed`}
              value={form.email}
              readOnly
            />
          </div>
          <div>
            <SectionLabel>Phone Number</SectionLabel>
            <input
              className={inputClass}
              value={form.phone}
              onChange={(e) => handleChange('phone', e.target.value)}
            />
          </div>
          <div>
            <SectionLabel>Medical License Number</SectionLabel>
            <input
              className={inputClass}
              value={form.licenseNumber}
              onChange={(e) => handleChange('licenseNumber', e.target.value)}
            />
          </div>
          <div>
            <SectionLabel>Specialization</SectionLabel>
            <input
              className={inputClass}
              value={form.specialization}
              onChange={(e) => handleChange('specialization', e.target.value)}
            />
          </div>
          <div>
            <SectionLabel>Years of Experience</SectionLabel>
            <input
              className={inputClass}
              type="number"
              min="0"
              value={form.yearsOfExperience}
              onChange={(e) => handleChange('yearsOfExperience', e.target.value)}
            />
          </div>
        </div>

        <div className="mt-6 flex justify-end">
          <button
            type="button"
            className="w-full sm:w-auto rounded-md bg-[var(--color-primary)] px-5 py-2 text-sm font-medium text-white hover:opacity-90 transition-opacity"
          >
            Save Changes
          </button>
        </div>
      </div>
    </div>
  )
}

// ─── Tab: Notifications ───────────────────────────────────────────────────────

const NOTIFICATION_TYPES = [
  {
    key: 'critical',
    label: 'Critical Alerts',
    description: 'Urgent patient alerts requiring immediate action',
  },
  {
    key: 'pipeline',
    label: 'Pipeline Complete',
    description: 'AI analysis pipeline has finished processing',
  },
  {
    key: 'specialist',
    label: 'Specialist Response',
    description: 'A specialist has responded to your consultation request',
  },
  {
    key: 'newCase',
    label: 'New Case Assigned',
    description: 'A new case has been assigned to you',
  },
  {
    key: 'digest',
    label: 'Daily Digest',
    description: 'Summary of daily activity and pending tasks',
  },
]

const CHANNELS = ['Email', 'SMS', 'In-app']

function NotificationsTab() {
  const [toggles, setToggles] = useState<NotificationToggles>({
    critical: { Email: true, SMS: true, 'In-app': true },
    pipeline: { Email: true, SMS: false, 'In-app': true },
    specialist: { Email: true, SMS: false, 'In-app': true },
    newCase: { Email: true, SMS: true, 'In-app': true },
    digest: { Email: true, SMS: false, 'In-app': false },
  })

  function handleToggle(typeKey: string, channel: string, value: boolean) {
    setToggles((prev) => ({
      ...prev,
      [typeKey]: { ...prev[typeKey], [channel]: value },
    }))
  }

  return (
    <div className={cardClass}>
      <h2 className="text-base font-semibold text-[var(--color-text-primary)] mb-5">
        Notification Preferences
      </h2>

      {/* Header row */}
      <div className="hidden sm:grid grid-cols-[1fr_repeat(3,5rem)] gap-4 mb-3 pb-3 border-b border-[var(--color-border)]">
        <span className="text-xs font-medium text-[var(--color-text-muted)] uppercase tracking-wide">
          Notification Type
        </span>
        {CHANNELS.map((ch) => (
          <span
            key={ch}
            className="text-xs font-medium text-[var(--color-text-muted)] uppercase tracking-wide text-center"
          >
            {ch}
          </span>
        ))}
      </div>

      <div className="space-y-4">
        {NOTIFICATION_TYPES.map((nt) => (
          <div
            key={nt.key}
            className="grid grid-cols-1 sm:grid-cols-[1fr_repeat(3,5rem)] gap-3 sm:gap-4 items-center py-3 border-b border-[var(--color-border)] last:border-0"
          >
            <div>
              <p className="text-sm font-medium text-[var(--color-text-primary)]">
                {nt.label}
              </p>
              <p className="text-xs text-[var(--color-text-muted)] mt-0.5">
                {nt.description}
              </p>
            </div>
            <div className="flex sm:block items-center gap-4">
              {CHANNELS.map((ch) => (
                <div key={ch} className="flex sm:justify-center items-center gap-2">
                  <span className="text-xs text-[var(--color-text-muted)] sm:hidden">
                    {ch}
                  </span>
                  <Toggle
                    checked={toggles[nt.key]?.[ch] ?? false}
                    onChange={(v) => handleToggle(nt.key, ch, v)}
                  />
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}

// ─── Tab: Language ────────────────────────────────────────────────────────────

const LANGUAGES = [
  'Hindi',
  'English',
  'Tamil',
  'Telugu',
  'Kannada',
  'Malayalam',
  'Bengali',
  'Marathi',
  'Gujarati',
  'Punjabi',
  'Odia',
  'Assamese',
]

function LanguageTab() {
  const [selected, setSelected] = useState('Hindi')

  return (
    <div className="space-y-4">
      <div className={cardClass}>
        <h2 className="text-base font-semibold text-[var(--color-text-primary)] mb-5">
          Preferred Language
        </h2>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
          {LANGUAGES.map((lang) => (
            <label
              key={lang}
              className={`flex items-center gap-3 rounded-lg border px-4 py-3 cursor-pointer transition-colors ${
                selected === lang
                  ? 'border-[var(--color-primary)] bg-blue-500/5'
                  : 'border-[var(--color-border)] bg-[var(--color-bg-elevated)] hover:border-[var(--color-primary)]/40'
              }`}
            >
              <input
                type="radio"
                name="language"
                value={lang}
                checked={selected === lang}
                onChange={() => setSelected(lang)}
                className="accent-[var(--color-primary)] h-4 w-4"
              />
              <span className="text-sm text-[var(--color-text-primary)]">{lang}</span>
            </label>
          ))}
        </div>

        <div className="mt-5 rounded-lg border border-blue-500/20 bg-blue-500/5 px-4 py-3 flex gap-3">
          <Globe className="h-4 w-4 text-blue-400 mt-0.5 shrink-0" />
          <p className="text-xs text-blue-400 leading-relaxed">
            Clinical notes will be translated to English for AI analysis regardless of
            display language.
          </p>
        </div>
      </div>
    </div>
  )
}

// ─── Tab: Specialty ───────────────────────────────────────────────────────────

const SPECIALTIES = [
  'Internal Medicine',
  'Cardiology',
  'Neurology',
  'Orthopedics',
  'Pediatrics',
  'OB/GYN',
  'Psychiatry',
  'Radiology',
  'Emergency Medicine',
  'Surgery',
  'Gastroenterology',
  'Nephrology',
  'Oncology',
  'Endocrinology',
  'Pulmonology',
]

const AI_AGENTS = [
  { key: 'nlp', label: 'NLP Processor' },
  { key: 'hypothesis', label: 'Hypothesis Generator' },
  { key: 'lab', label: 'Lab Analyzer' },
  { key: 'drug', label: 'Drug Interaction Checker' },
  { key: 'temporal', label: 'Temporal Analyzer' },
  { key: 'evidence', label: 'Evidence Retriever' },
  { key: 'imaging', label: 'Imaging Interpreter' },
  { key: 'epidemiology', label: 'Epidemiology Agent' },
]

function SpecialtyTab() {
  const [specialty, setSpecialty] = useState('Internal Medicine')
  const [subSpecialty, setSubSpecialty] = useState('')
  const [department, setDepartment] = useState('')
  const [configureAgents, setConfigureAgents] = useState(false)
  const [agentToggles, setAgentToggles] = useState<Record<string, boolean>>(
    Object.fromEntries(AI_AGENTS.map((a) => [a.key, true]))
  )

  function handleAgentToggle(key: string, val: boolean) {
    setAgentToggles((prev) => ({ ...prev, [key]: val }))
  }

  return (
    <div className="space-y-4">
      <div className={cardClass}>
        <h2 className="text-base font-semibold text-[var(--color-text-primary)] mb-5">
          Specialty Configuration
        </h2>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-4">
          <div>
            <SectionLabel>Primary Specialty</SectionLabel>
            <div className="relative">
              <select
                className={`${inputClass} appearance-none pr-8`}
                value={specialty}
                onChange={(e) => setSpecialty(e.target.value)}
              >
                {SPECIALTIES.map((s) => (
                  <option key={s} value={s}>
                    {s}
                  </option>
                ))}
              </select>
              <ChevronDown className="pointer-events-none absolute right-2.5 top-1/2 -translate-y-1/2 h-4 w-4 text-[var(--color-text-muted)]" />
            </div>
          </div>
          <div>
            <SectionLabel>Sub-specialty</SectionLabel>
            <input
              className={inputClass}
              placeholder="e.g. Interventional Cardiology"
              value={subSpecialty}
              onChange={(e) => setSubSpecialty(e.target.value)}
            />
          </div>
          <div className="sm:col-span-2">
            <SectionLabel>Department</SectionLabel>
            <input
              className={inputClass}
              placeholder="e.g. Department of Medicine"
              value={department}
              onChange={(e) => setDepartment(e.target.value)}
            />
          </div>
        </div>

        <div className="flex items-center justify-between rounded-lg border border-[var(--color-border)] bg-[var(--color-bg-elevated)] px-4 py-3">
          <div>
            <p className="text-sm font-medium text-[var(--color-text-primary)]">
              Configure AI agents for my specialty
            </p>
            <p className="text-xs text-[var(--color-text-muted)] mt-0.5">
              Enable or disable specific AI agents based on your clinical workflow
            </p>
          </div>
          <Toggle checked={configureAgents} onChange={setConfigureAgents} />
        </div>

        {configureAgents && (
          <div className="mt-4 space-y-2">
            <p className="text-xs font-medium text-[var(--color-text-muted)] uppercase tracking-wide mb-3">
              AI Agents
            </p>
            {AI_AGENTS.map((agent) => (
              <div
                key={agent.key}
                className="flex items-center justify-between rounded-lg border border-[var(--color-border)] px-4 py-2.5"
              >
                <span className="text-sm text-[var(--color-text-primary)]">
                  {agent.label}
                </span>
                <Toggle
                  checked={agentToggles[agent.key] ?? true}
                  onChange={(v) => handleAgentToggle(agent.key, v)}
                />
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}

// ─── Tab: EHR Integration ─────────────────────────────────────────────────────

function EhrTab() {
  const [fhirUrl, setFhirUrl] = useState('')
  const [authMethod, setAuthMethod] = useState<'bearer' | 'basic' | 'oauth'>('bearer')
  const [bearerToken, setBearerToken] = useState('')
  const [basicUsername, setBasicUsername] = useState('')
  const [basicPassword, setBasicPassword] = useState('')
  const [oauthClientId, setOauthClientId] = useState('')
  const [oauthClientSecret, setOauthClientSecret] = useState('')
  const [connectionStatus, setConnectionStatus] = useState<EhrConnectionStatus>('idle')

  function handleTestConnection() {
    setConnectionStatus('testing')
    setTimeout(() => {
      setConnectionStatus('connected')
    }, 1500)
  }

  return (
    <div className="space-y-4">
      <div className={cardClass}>
        <h2 className="text-base font-semibold text-[var(--color-text-primary)] mb-5">
          FHIR Endpoint Configuration
        </h2>

        <div className="space-y-4">
          <div>
            <SectionLabel>FHIR Endpoint URL</SectionLabel>
            <input
              className={inputClass}
              placeholder="https://fhir.example.com/r4"
              value={fhirUrl}
              onChange={(e) => setFhirUrl(e.target.value)}
            />
          </div>

          <div>
            <SectionLabel>Authentication Method</SectionLabel>
            <div className="flex flex-wrap gap-3 mt-1">
              {(
                [
                  { value: 'bearer', label: 'Bearer Token' },
                  { value: 'basic', label: 'Basic Auth' },
                  { value: 'oauth', label: 'OAuth 2.0' },
                ] as const
              ).map((opt) => (
                <label
                  key={opt.value}
                  className={`flex items-center gap-2 rounded-lg border px-4 py-2 cursor-pointer text-sm transition-colors ${
                    authMethod === opt.value
                      ? 'border-[var(--color-primary)] bg-blue-500/5 text-[var(--color-primary)]'
                      : 'border-[var(--color-border)] bg-[var(--color-bg-elevated)] text-[var(--color-text-secondary)]'
                  }`}
                >
                  <input
                    type="radio"
                    name="authMethod"
                    value={opt.value}
                    checked={authMethod === opt.value}
                    onChange={() => setAuthMethod(opt.value)}
                    className="accent-[var(--color-primary)] h-4 w-4"
                  />
                  {opt.label}
                </label>
              ))}
            </div>
          </div>

          {authMethod === 'bearer' && (
            <div>
              <SectionLabel>Bearer Token</SectionLabel>
              <input
                className={inputClass}
                type="password"
                placeholder="Enter bearer token"
                value={bearerToken}
                onChange={(e) => setBearerToken(e.target.value)}
              />
            </div>
          )}

          {authMethod === 'basic' && (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <SectionLabel>Username</SectionLabel>
                <input
                  className={inputClass}
                  placeholder="Username"
                  value={basicUsername}
                  onChange={(e) => setBasicUsername(e.target.value)}
                />
              </div>
              <div>
                <SectionLabel>Password</SectionLabel>
                <input
                  className={inputClass}
                  type="password"
                  placeholder="Password"
                  value={basicPassword}
                  onChange={(e) => setBasicPassword(e.target.value)}
                />
              </div>
            </div>
          )}

          {authMethod === 'oauth' && (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <SectionLabel>Client ID</SectionLabel>
                <input
                  className={inputClass}
                  placeholder="OAuth Client ID"
                  value={oauthClientId}
                  onChange={(e) => setOauthClientId(e.target.value)}
                />
              </div>
              <div>
                <SectionLabel>Client Secret</SectionLabel>
                <input
                  className={inputClass}
                  type="password"
                  placeholder="OAuth Client Secret"
                  value={oauthClientSecret}
                  onChange={(e) => setOauthClientSecret(e.target.value)}
                />
              </div>
            </div>
          )}

          <div className="flex items-center gap-3 pt-1">
            <button
              type="button"
              onClick={handleTestConnection}
              disabled={connectionStatus === 'testing'}
              className="rounded-md border border-[var(--color-border)] bg-[var(--color-bg-elevated)] px-4 py-2 text-sm font-medium text-[var(--color-text-secondary)] hover:text-[var(--color-text-primary)] disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
            >
              {connectionStatus === 'testing' ? 'Testing...' : 'Test Connection'}
            </button>
            {connectionStatus === 'connected' && (
              <StatusBadge label="Connected" variant="success" dot />
            )}
          </div>
        </div>
      </div>

      <div className={cardClass}>
        <h2 className="text-base font-semibold text-[var(--color-text-primary)] mb-4">
          Connected Endpoints
        </h2>
        <div className="rounded-lg border border-[var(--color-border)] bg-[var(--color-bg-elevated)] px-4 py-3 flex items-center justify-between gap-4">
          <div>
            <p className="text-sm font-medium text-[var(--color-text-primary)]">
              Apollo FHIR R4
            </p>
            <p className="text-xs text-[var(--color-text-muted)] mt-0.5">
              https://fhir.apollohospitals.com/r4
            </p>
          </div>
          <StatusBadge label="Connected" variant="success" dot />
        </div>
      </div>
    </div>
  )
}

// ─── Tab: ABDM Setup ──────────────────────────────────────────────────────────

function AbdmTab() {
  const [abhaInput, setAbhaInput] = useState('')
  const [hrpId, setHrpId] = useState('')
  const [autoConsent, setAutoConsent] = useState(false)

  return (
    <div className="space-y-4">
      <div className={cardClass}>
        <div className="flex items-center justify-between mb-5">
          <h2 className="text-base font-semibold text-[var(--color-text-primary)]">
            ABDM Integration
          </h2>
          <StatusBadge label="Connected" variant="success" dot />
        </div>

        <div className="space-y-4">
          <div>
            <SectionLabel>ABHA Verification</SectionLabel>
            <div className="flex gap-2">
              <input
                className={inputClass}
                placeholder="Enter ABHA number (e.g. 91-1234-5678-9012)"
                value={abhaInput}
                onChange={(e) => setAbhaInput(e.target.value)}
              />
              <button
                type="button"
                className="shrink-0 rounded-md bg-[var(--color-primary)] px-4 py-2 text-sm font-medium text-white hover:opacity-90 transition-opacity"
              >
                Verify
              </button>
            </div>
          </div>

          <div>
            <SectionLabel>HRP ID</SectionLabel>
            <input
              className={inputClass}
              placeholder="Health Records Provider ID"
              value={hrpId}
              onChange={(e) => setHrpId(e.target.value)}
            />
          </div>

          <div className="flex items-center justify-between rounded-lg border border-[var(--color-border)] bg-[var(--color-bg-elevated)] px-4 py-3">
            <div>
              <p className="text-sm font-medium text-[var(--color-text-primary)]">
                Enable auto-consent for linked records
              </p>
              <p className="text-xs text-[var(--color-text-muted)] mt-0.5">
                Automatically grant consent for health records linked to verified ABHA IDs
              </p>
            </div>
            <input
              type="checkbox"
              checked={autoConsent}
              onChange={(e) => setAutoConsent(e.target.checked)}
              className="h-4 w-4 rounded accent-[var(--color-primary)] cursor-pointer"
            />
          </div>
        </div>
      </div>
    </div>
  )
}

// ─── Tab: API Keys ────────────────────────────────────────────────────────────

type ApiKey = {
  id: string
  name: string
  masked: string
  created: string
  lastUsed: string
}

const INITIAL_KEYS: ApiKey[] = [
  {
    id: '1',
    name: 'Production Key',
    masked: 'sk-...a8f2',
    created: '2026-01-15',
    lastUsed: '2026-07-04',
  },
  {
    id: '2',
    name: 'Staging Key',
    masked: 'sk-...c4d1',
    created: '2026-03-20',
    lastUsed: '2026-06-30',
  },
]

function ApiKeysTab() {
  const [keys, setKeys] = useState<ApiKey[]>(INITIAL_KEYS)
  const [newKeyModal, setNewKeyModal] = useState(false)
  const [generatedKey] = useState('sk-med-a1b2c3d4e5f6a7b8c9d0e1f2a3b4c5d6')
  const [copied, setCopied] = useState(false)

  function handleRevoke(id: string) {
    setKeys((prev) => prev.filter((k) => k.id !== id))
  }

  function handleCopy() {
    navigator.clipboard.writeText(generatedKey).catch(() => {})
    setCopied(true)
    setTimeout(() => setCopied(false), 2000)
  }

  return (
    <>
      <div className={cardClass}>
        <div className="flex items-center justify-between mb-5">
          <h2 className="text-base font-semibold text-[var(--color-text-primary)]">
            API Keys
          </h2>
          <button
            type="button"
            onClick={() => setNewKeyModal(true)}
            className="rounded-md bg-[var(--color-primary)] px-4 py-2 text-sm font-medium text-white hover:opacity-90 transition-opacity"
          >
            Generate New Key
          </button>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-[var(--color-border)]">
                {['Name', 'Key', 'Created', 'Last Used', ''].map((h) => (
                  <th
                    key={h}
                    className="pb-3 text-left text-xs font-medium text-[var(--color-text-muted)] uppercase tracking-wide pr-4 last:pr-0"
                  >
                    {h}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-[var(--color-border)]">
              {keys.map((key) => (
                <tr key={key.id}>
                  <td className="py-3 pr-4 font-medium text-[var(--color-text-primary)]">
                    {key.name}
                  </td>
                  <td className="py-3 pr-4 font-mono text-[var(--color-text-secondary)]">
                    {key.masked}
                  </td>
                  <td className="py-3 pr-4 text-[var(--color-text-muted)]">
                    {key.created}
                  </td>
                  <td className="py-3 pr-4 text-[var(--color-text-muted)]">
                    {key.lastUsed}
                  </td>
                  <td className="py-3">
                    <button
                      type="button"
                      onClick={() => handleRevoke(key.id)}
                      className="text-xs font-medium text-red-400 hover:text-red-300 transition-colors"
                    >
                      Revoke
                    </button>
                  </td>
                </tr>
              ))}
              {keys.length === 0 && (
                <tr>
                  <td
                    colSpan={5}
                    className="py-8 text-center text-sm text-[var(--color-text-muted)]"
                  >
                    No active API keys
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Modal */}
      {newKeyModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
          <div className="w-full max-w-md rounded-xl border border-[var(--color-border)] bg-[var(--color-bg-surface)] p-6 shadow-2xl">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-base font-semibold text-[var(--color-text-primary)]">
                New API Key Generated
              </h3>
              <button
                type="button"
                onClick={() => setNewKeyModal(false)}
                className="text-[var(--color-text-muted)] hover:text-[var(--color-text-primary)] transition-colors"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <p className="text-xs text-[var(--color-text-muted)] mb-3">
              Copy this key now. You will not be able to see it again.
            </p>

            <div className="flex items-center gap-2 rounded-lg border border-[var(--color-border)] bg-[var(--color-bg-elevated)] px-3 py-2 mb-5">
              <code className="flex-1 text-xs font-mono text-[var(--color-text-primary)] break-all">
                {generatedKey}
              </code>
              <button
                type="button"
                onClick={handleCopy}
                className="shrink-0 text-[var(--color-text-muted)] hover:text-[var(--color-primary)] transition-colors"
              >
                <Copy className="h-4 w-4" />
              </button>
            </div>

            {copied && (
              <p className="text-xs text-emerald-400 mb-3">Copied to clipboard!</p>
            )}

            <div className="flex gap-2 justify-end">
              <button
                type="button"
                onClick={handleCopy}
                className="rounded-md border border-[var(--color-border)] bg-[var(--color-bg-elevated)] px-4 py-2 text-sm font-medium text-[var(--color-text-secondary)] hover:text-[var(--color-text-primary)] transition-colors"
              >
                Copy Key
              </button>
              <button
                type="button"
                onClick={() => setNewKeyModal(false)}
                className="rounded-md bg-[var(--color-primary)] px-4 py-2 text-sm font-medium text-white hover:opacity-90 transition-opacity"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  )
}

// ─── Tab: Billing ─────────────────────────────────────────────────────────────

function BillingTab() {
  const apiCallsUsed = 12400
  const apiCallsTotal = 50000
  const apiCallsPct = (apiCallsUsed / apiCallsTotal) * 100

  return (
    <div className="space-y-4">
      {/* Current Plan */}
      <div className={cardClass}>
        <div className="flex items-start justify-between gap-4 mb-4">
          <div>
            <p className="text-xs font-medium text-[var(--color-text-muted)] uppercase tracking-wide mb-1">
              Current Plan
            </p>
            <h2 className="text-lg font-semibold text-[var(--color-text-primary)]">
              Clinic Plan
            </h2>
            <p className="text-2xl font-bold text-[var(--color-primary)] mt-1">
              ₹4,999
              <span className="text-sm font-normal text-[var(--color-text-muted)]">
                /month
              </span>
            </p>
          </div>
          <StatusBadge label="Active" variant="success" dot />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mb-5 text-sm">
          <div className="rounded-lg border border-[var(--color-border)] bg-[var(--color-bg-elevated)] px-4 py-3">
            <p className="text-xs text-[var(--color-text-muted)] mb-0.5">Next Billing Date</p>
            <p className="font-medium text-[var(--color-text-primary)]">2026-08-01</p>
          </div>
          <div className="rounded-lg border border-[var(--color-border)] bg-[var(--color-bg-elevated)] px-4 py-3">
            <p className="text-xs text-[var(--color-text-muted)] mb-0.5">Payment Method</p>
            <p className="font-medium text-[var(--color-text-primary)]">
              Visa ending in 4242
            </p>
          </div>
        </div>

        <div className="flex flex-wrap gap-3">
          <button
            type="button"
            className="rounded-md bg-[var(--color-primary)] px-4 py-2 text-sm font-medium text-white hover:opacity-90 transition-opacity"
          >
            Upgrade Plan
          </button>
          <button
            type="button"
            className="rounded-md border border-[var(--color-border)] bg-[var(--color-bg-elevated)] px-4 py-2 text-sm font-medium text-[var(--color-text-secondary)] hover:text-[var(--color-text-primary)] transition-colors"
          >
            Change Payment Method
          </button>
        </div>
      </div>

      {/* Usage */}
      <div className={cardClass}>
        <h2 className="text-base font-semibold text-[var(--color-text-primary)] mb-5">
          Usage This Month
        </h2>

        <div className="space-y-5">
          {/* Cases */}
          <div>
            <div className="flex items-center justify-between mb-1.5">
              <span className="text-sm text-[var(--color-text-secondary)]">
                Cases this month
              </span>
              <span className="text-sm font-medium text-[var(--color-text-primary)]">
                234 / ∞
              </span>
            </div>
            <div className="h-2 w-full rounded-full bg-[var(--color-bg-elevated)]">
              <div
                className="h-2 rounded-full bg-[var(--color-primary)]"
                style={{ width: '30%' }}
              />
            </div>
            <p className="text-xs text-[var(--color-text-muted)] mt-1">Unlimited</p>
          </div>

          {/* API Calls */}
          <div>
            <div className="flex items-center justify-between mb-1.5">
              <span className="text-sm text-[var(--color-text-secondary)]">API Calls</span>
              <span className="text-sm font-medium text-[var(--color-text-primary)]">
                {apiCallsUsed.toLocaleString()} / {apiCallsTotal.toLocaleString()}
              </span>
            </div>
            <div className="h-2 w-full rounded-full bg-[var(--color-bg-elevated)]">
              <div
                className="h-2 rounded-full bg-[var(--color-primary)]"
                style={{ width: `${apiCallsPct}%` }}
              />
            </div>
            <p className="text-xs text-[var(--color-text-muted)] mt-1">
              {apiCallsPct.toFixed(1)}% used
            </p>
          </div>
        </div>
      </div>
    </div>
  )
}

// ─── Tab definitions ──────────────────────────────────────────────────────────

const TABS: { id: TabId; label: string; icon: React.ReactNode }[] = [
  { id: 'profile', label: 'Profile', icon: <User className="h-4 w-4" /> },
  { id: 'notifications', label: 'Notifications', icon: <Bell className="h-4 w-4" /> },
  { id: 'language', label: 'Language', icon: <Globe className="h-4 w-4" /> },
  { id: 'specialty', label: 'Specialty', icon: <Stethoscope className="h-4 w-4" /> },
  { id: 'ehr', label: 'EHR Integration', icon: <Database className="h-4 w-4" /> },
  { id: 'abdm', label: 'ABDM Setup', icon: <Shield className="h-4 w-4" /> },
  { id: 'apikeys', label: 'API Keys', icon: <Key className="h-4 w-4" /> },
  { id: 'billing', label: 'Billing', icon: <CreditCard className="h-4 w-4" /> },
]

// ─── Page ─────────────────────────────────────────────────────────────────────

export default function SettingsPage() {
  const [activeTab, setActiveTab] = useState<string>('profile')

  function renderContent() {
    switch (activeTab) {
      case 'profile':
        return <ProfileTab />
      case 'notifications':
        return <NotificationsTab />
      case 'language':
        return <LanguageTab />
      case 'specialty':
        return <SpecialtyTab />
      case 'ehr':
        return <EhrTab />
      case 'abdm':
        return <AbdmTab />
      case 'apikeys':
        return <ApiKeysTab />
      case 'billing':
        return <BillingTab />
      default:
        return null
    }
  }

  return (
    <div className="min-h-screen bg-[var(--color-bg-surface)]">
      <div className="mx-auto max-w-5xl px-4 py-8">
        <PageHeader
          title="Settings"
          subtitle="Manage your account, integrations, and preferences"
        />

        {/* Tab bar */}
        <div className="mb-6 -mx-4 px-4 overflow-x-auto">
          <div className="flex min-w-max border-b border-[var(--color-border)]">
            {TABS.map((tab) => {
              const isActive = activeTab === tab.id
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setActiveTab(tab.id)}
                  className={`flex items-center gap-2 whitespace-nowrap px-4 py-2.5 text-sm font-medium transition-colors border-b-2 -mb-px ${
                    isActive
                      ? 'border-[var(--color-primary)] text-[var(--color-primary)]'
                      : 'border-transparent text-[var(--color-text-muted)] hover:text-[var(--color-text-secondary)]'
                  }`}
                >
                  {tab.icon}
                  {tab.label}
                </button>
              )
            })}
          </div>
        </div>

        {/* Tab content */}
        <div>{renderContent()}</div>
      </div>
    </div>
  )
}
