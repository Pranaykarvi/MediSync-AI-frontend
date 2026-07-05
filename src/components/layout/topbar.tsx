'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { Bell, ChevronRight, PanelLeft } from 'lucide-react'
import { cn } from '@/lib/utils'
import { useUIStore } from '@/store/useUIStore'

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
    <nav aria-label="Breadcrumb" className="flex items-center gap-1.5 text-[13px] min-w-0">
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
              <span className="font-medium text-text-secondary truncate">{label}</span>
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
  const { sidebarCollapsed, toggleSidebar } = useUIStore()

  return (
    <header
      className={cn(
        'flex h-topbar shrink-0 items-center gap-3 border-b border-border-subtle/60 px-4',
        className
      )}
      style={{
        background: 'rgba(10,15,30,0.85)',
        backdropFilter: 'blur(12px)',
        WebkitBackdropFilter: 'blur(12px)',
      }}
    >
      <button
        type="button"
        onClick={toggleSidebar}
        className="hidden md:flex h-8 w-8 shrink-0 items-center justify-center rounded-md text-text-muted hover:text-text-primary hover:bg-bg-hover transition-colors duration-fast"
        aria-label={sidebarCollapsed ? 'Expand sidebar' : 'Collapse sidebar'}
        aria-expanded={!sidebarCollapsed}
      >
        <PanelLeft className="h-4 w-4" aria-hidden />
      </button>

      <div className="h-4 w-px shrink-0 bg-border-subtle hidden md:block" aria-hidden />

      <div className="flex-1 min-w-0">
        <Breadcrumbs />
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
