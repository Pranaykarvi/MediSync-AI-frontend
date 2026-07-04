'use client'

import { cn } from '@/lib/utils/cn'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { Bell, Search, ChevronRight, Cpu } from 'lucide-react'
import { AgentPulseRing } from '@/components/clinical/agent-pulse-ring'
import { useState } from 'react'

const BREADCRUMB_LABELS: Record<string, string> = {
  app: 'App',
  dashboard: 'Dashboard',
  cases: 'Cases',
  new: 'New Case',
  patients: 'Patients',
  alerts: 'Alerts',
  analytics: 'Analytics',
  prescriptions: 'Prescriptions',
  telemedicine: 'Telemedicine',
  'community-health': 'Community Health',
  operations: 'Operations',
  settings: 'Settings',
  organization: 'Organization',
  'audit-log': 'Audit Log',
  research: 'Research',
}

interface TopBarProps {
  pipelineActive?: boolean
  notificationCount?: number
  className?: string
}

function Breadcrumbs() {
  const pathname = usePathname()
  const segments = pathname.split('/').filter(Boolean)

  return (
    <nav aria-label="Breadcrumb" className="flex items-center gap-1.5 text-sm">
      {segments.map((segment, index) => {
        const isLast = index === segments.length - 1
        const label = BREADCRUMB_LABELS[segment] || segment
        const href = '/' + segments.slice(0, index + 1).join('/')

        return (
          <span key={segment} className="flex items-center gap-1.5">
            {index > 0 && (
              <ChevronRight className="h-3.5 w-3.5 text-[var(--color-text-muted)]" aria-hidden />
            )}
            {isLast ? (
              <span className="font-medium text-[var(--color-text-primary)]">{label}</span>
            ) : (
              <Link
                href={href}
                className="text-[var(--color-text-muted)] hover:text-[var(--color-text-secondary)] transition-colors"
              >
                {label}
              </Link>
            )}
          </span>
        )
      })}
    </nav>
  )
}

export function TopBar({ pipelineActive = false, notificationCount = 3, className }: TopBarProps) {
  const [searchFocused, setSearchFocused] = useState(false)

  return (
    <header
      className={cn(
        'flex h-14 shrink-0 items-center gap-4 border-b border-[var(--color-border)] bg-[var(--color-bg-surface)] px-4',
        className
      )}
    >
      {/* Breadcrumbs */}
      <div className="flex-1 min-w-0">
        <Breadcrumbs />
      </div>

      {/* Global search */}
      <div className={cn('relative hidden sm:flex items-center', searchFocused ? 'w-72' : 'w-48', 'transition-all duration-200')}>
        <Search className="absolute left-2.5 h-3.5 w-3.5 text-[var(--color-text-muted)]" aria-hidden />
        <input
          type="search"
          placeholder="Search cases, patients…"
          onFocus={() => setSearchFocused(true)}
          onBlur={() => setSearchFocused(false)}
          className="w-full rounded-md border border-[var(--color-border)] bg-[var(--color-bg-elevated)] pl-8 pr-3 py-1.5 text-sm text-[var(--color-text-primary)] placeholder-[var(--color-text-muted)] focus:outline-none focus:border-[var(--color-primary)] focus:ring-1 focus:ring-[var(--color-primary-glow)] transition-all"
          aria-label="Global search"
        />
        <kbd className="absolute right-2 hidden text-xs text-[var(--color-text-muted)] sm:flex items-center gap-0.5 pointer-events-none">
          <span>⌘K</span>
        </kbd>
      </div>

      {/* Pipeline indicator */}
      {pipelineActive && (
        <div className="flex items-center gap-2 rounded-md border border-[var(--color-primary)]/20 bg-[var(--color-primary-glow)] px-3 py-1.5">
          <AgentPulseRing size="sm" className="h-5 w-5" />
          <span className="text-xs font-medium text-[var(--color-primary)]">Pipeline Active</span>
        </div>
      )}

      {/* Notifications */}
      <Link
        href="/app/alerts"
        className="relative flex h-8 w-8 items-center justify-center rounded-md text-[var(--color-text-muted)] hover:text-[var(--color-text-primary)] hover:bg-[var(--color-bg-elevated)] transition-colors"
        aria-label={`Notifications${notificationCount > 0 ? `, ${notificationCount} unread` : ''}`}
      >
        <Bell className="h-4 w-4" aria-hidden />
        {notificationCount > 0 && (
          <span className="absolute -right-0.5 -top-0.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-red-500 px-0.5 text-xs font-bold text-white">
            {notificationCount}
          </span>
        )}
      </Link>
    </header>
  )
}
