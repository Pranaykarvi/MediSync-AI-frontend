'use client'

import { useState } from 'react'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { Bell, Search, ChevronRight } from 'lucide-react'
import { cn } from '@/lib/utils'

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
  vitals: 'Vitals',
  print: 'Print',
}

export interface TopBarProps {
  pipelineIndicator?: React.ReactNode
  notificationCount?: number
  className?: string
}

function Breadcrumbs() {
  const pathname = usePathname()
  // Skip 'app' segment — it's always present and adds no info
  const segments = pathname.split('/').filter((s) => Boolean(s) && s !== 'app')

  return (
    <nav aria-label="Breadcrumb" className="flex items-center gap-1.5 text-sm min-w-0">
      {segments.map((segment, index) => {
        const isLast = index === segments.length - 1
        const label = BREADCRUMB_LABELS[segment] ?? segment
        const href = '/app/' + segments.slice(0, index + 1).join('/')

        return (
          <span key={`${segment}-${index}`} className="flex items-center gap-1.5 min-w-0">
            {index > 0 && (
              <ChevronRight className="h-3.5 w-3.5 text-text-muted shrink-0" aria-hidden />
            )}
            {isLast ? (
              <span className="font-medium text-text-primary truncate">{label}</span>
            ) : (
              <Link
                href={href}
                className="text-text-muted hover:text-text-secondary transition-colors duration-fast truncate"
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

export function TopBar({
  pipelineIndicator,
  notificationCount = 0,
  className,
}: TopBarProps) {
  const [searchFocused, setSearchFocused] = useState(false)

  return (
    <header
      className={cn(
        'flex h-topbar shrink-0 items-center gap-4 border-b border-border-subtle/60 px-4',
        className
      )}
      style={{
        background: 'rgba(10,15,30,0.85)',
        backdropFilter: 'blur(12px)',
        WebkitBackdropFilter: 'blur(12px)',
      }}
    >
      <div className="flex-1 min-w-0">
        <Breadcrumbs />
      </div>

      <div
        className={cn(
          'relative hidden sm:flex items-center transition-all duration-base',
          searchFocused ? 'w-80' : 'w-[200px]'
        )}
      >
        <Search
          className="absolute left-2.5 h-3.5 w-3.5 text-text-muted"
          aria-hidden
        />
        <input
          type="search"
          placeholder="Search cases, patients…"
          onFocus={() => setSearchFocused(true)}
          onBlur={() => setSearchFocused(false)}
          className="h-8 w-full rounded-md border border-border-subtle bg-bg-base/60 pl-8 pr-12 text-sm text-text-primary placeholder:text-text-muted focus:outline-none focus:border-border-focus focus:ring-1 focus:ring-primary-muted transition-all duration-fast"
          aria-label="Global search"
        />
        <kbd className="absolute right-2 hidden text-xs text-text-muted sm:flex items-center pointer-events-none font-mono">
          ⌘K
        </kbd>
      </div>

      {pipelineIndicator && (
        <div className="flex items-center shrink-0">{pipelineIndicator}</div>
      )}

      <Link
        href="/app/alerts"
        className="relative flex h-8 w-8 items-center justify-center rounded-md text-text-muted hover:text-text-primary hover:bg-bg-hover transition-colors duration-fast shrink-0"
        aria-label={
          notificationCount > 0
            ? `Notifications, ${notificationCount} unread`
            : 'Notifications'
        }
      >
        <Bell className="h-4 w-4" aria-hidden />
        {notificationCount > 0 && (
          <span className="absolute -right-0.5 -top-0.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-danger px-0.5 text-2xs font-bold text-text-primary">
            {notificationCount > 9 ? '9+' : notificationCount}
          </span>
        )}
      </Link>
    </header>
  )
}
