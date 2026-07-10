'use client'

import dynamic from 'next/dynamic'
import type { AgentState } from './orb-inner'

export type { AgentState }

export const VoiceSessionOrb = dynamic(
  () => import('./orb-inner').then((mod) => mod.Orb),
  {
    ssr: false,
    loading: () => (
      <div className="flex h-full w-full items-center justify-center">
        <div className="h-32 w-32 rounded-full border border-border-secondary bg-surface-secondary animate-pulse" />
      </div>
    ),
  }
)

export const MONO_ORB_COLORS: [string, string] = ['#e5e5e5', '#a3a3a3']
