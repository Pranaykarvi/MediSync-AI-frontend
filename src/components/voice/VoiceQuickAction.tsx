'use client'

import { useState } from 'react'
import { Phone, Mic } from 'lucide-react'
import { useCurrentUser } from '@/hooks/useCurrentUser'
import { VoiceCallPanel, type VoicePersona } from '@/components/voice/VoiceCallPanel'

type VoiceEntry = {
  label: string
  description: string
  persona: VoicePersona
  Icon: typeof Phone
}

const DOCTOR_LINE: VoiceEntry = {
  label: 'Call Doctor Line',
  description: 'Voice briefing on any patient case',
  persona: 'doctor_line',
  Icon: Phone,
}

const ROLE_MAP: Record<string, VoiceEntry> = {
  doctor: DOCTOR_LINE,
  nurse: DOCTOR_LINE,
  hospital_admin: DOCTOR_LINE,
  front_desk: {
    label: 'Call Setu',
    description: 'Voice appointment booking',
    persona: 'appointment_taker',
    Icon: Phone,
  },
  community_health_worker: {
    label: 'Start Intake Call',
    description: 'Aarogya patient intake by voice',
    persona: 'patient_intake',
    Icon: Mic,
  },
}

export function VoiceQuickAction() {
  const [open, setOpen] = useState(false)
  const { data: me } = useCurrentUser()
  const role = me?.role

  const { label, description, persona, Icon } =
    (role && ROLE_MAP[role]) || DOCTOR_LINE

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        className="flex w-full items-start gap-3 rounded-md border border-border-secondary px-3 py-2.5 text-left text-sm text-secondary transition-colors hover:bg-surface-secondary hover:text-foreground"
      >
        <Icon className="mt-0.5 h-4 w-4 shrink-0" aria-hidden />
        <span className="min-w-0 flex-1">
          <span className="block font-medium text-foreground">{label}</span>
          <span className="mt-0.5 block text-xs text-secondary">{description}</span>
        </span>
      </button>

      {open && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-6">
          <div className="h-[600px] w-full max-w-3xl">
            <VoiceCallPanel agentPersona={persona} onEnd={() => setOpen(false)} />
          </div>
        </div>
      )}
    </>
  )
}
