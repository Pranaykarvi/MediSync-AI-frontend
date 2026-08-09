'use client'

import { useState } from 'react'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import {
  LayoutDashboard,
  FolderOpen,
  Users,
  BarChart3,
  Bell,
  Video,
  FileText,
  MapPin,
  PhoneIncoming,
  Building2,
  Settings,
  Shield,
  FlaskConical,
  ChevronUp,
  Plus,
  Search,
  Calendar,
  type LucideIcon,
} from 'lucide-react'
import { cn } from '@/lib/utils'
import { useUIStore } from '@/store/useUIStore'
import { useAlertStore } from '@/store/useAlertStore'
import { useCurrentUser } from '@/hooks/useCurrentUser'
import { canAccessNavItem } from '@/lib/permissions'
import { UserMenu } from '@/components/layout/user-menu'
import { VoiceCallPanel } from '@/components/voice/VoiceCallPanel'
import type { OrgRole } from '@/types/user'

const ROLE_LABEL: Record<OrgRole, string> = {
  hospital_admin: 'Hospital Admin',
  doctor: 'Doctor',
  nurse: 'Nurse',
  front_desk: 'Front Desk',
  community_health_worker: 'Community Health Worker',
}

interface NavItem {
  href: string
  label: string
  icon: LucideIcon
  badge?: number
  group: 'main' | 'clinical' | 'admin'
}

const NAV_ITEMS: NavItem[] = [
  { href: '/app/dashboard', label: 'Dashboard', icon: LayoutDashboard, group: 'main' },
  { href: '/app/cases', label: 'Cases', icon: FolderOpen, group: 'main' },
  { href: '/app/patients', label: 'Patients', icon: Users, group: 'main' },
  { href: '/app/alerts', label: 'Alerts', icon: Bell, group: 'main' },
  { href: '/app/analytics', label: 'Analytics', icon: BarChart3, group: 'clinical' },
  { href: '/app/prescriptions', label: 'Prescriptions', icon: FileText, group: 'clinical' },
  { href: '/app/telemedicine', label: 'Telemedicine', icon: Video, group: 'clinical' },
  { href: '/app/reception', label: 'Reception', icon: PhoneIncoming, group: 'clinical' },
  { href: '/app/community-health', label: 'Community', icon: MapPin, group: 'clinical' },
  { href: '/app/operations', label: 'Operations', icon: Building2, group: 'admin' },
  { href: '/app/research', label: 'Research', icon: FlaskConical, group: 'admin' },
  { href: '/app/audit-log', label: 'Audit Log', icon: Shield, group: 'admin' },
  { href: '/app/settings', label: 'Settings', icon: Settings, group: 'admin' },
]

const GROUP_LABELS: Record<NavItem['group'], string> = {
  main: 'Overview',
  clinical: 'Clinical',
  admin: 'Admin',
}

const GROUPS: NavItem['group'][] = ['main', 'clinical', 'admin']

export interface SidebarProps {
  className?: string
}

function NavLink({
  item,
  collapsed,
  isActive,
}: {
  item: NavItem
  collapsed: boolean
  isActive: boolean
}) {
  const Icon = item.icon

  return (
    <Link
      href={item.href}
      className={cn(
        'group relative flex items-center rounded-lg transition-colors duration-200',
        collapsed ? 'h-10 w-10 justify-center mx-auto' : 'h-8 px-3 gap-2.5',
        isActive
          ? 'bg-foreground text-background font-semibold'
          : 'text-secondary hover:bg-surface-secondary hover:text-foreground'
      )}
      aria-current={isActive ? 'page' : undefined}
      aria-label={collapsed ? item.label : undefined}
      title={collapsed ? item.label : undefined}
    >
      <Icon
        className={cn(
          'shrink-0',
          collapsed ? 'h-[18px] w-[18px]' : 'h-4 w-4',
          isActive ? 'text-background' : 'text-tertiary group-hover:text-secondary'
        )}
        aria-hidden
      />

      {!collapsed && (
        <span className="min-w-0 flex-1 truncate text-sm font-medium">{item.label}</span>
      )}

      {item.badge !== undefined && item.badge > 0 && (
        <span
          className={cn(
            'flex h-4 min-w-4 shrink-0 items-center justify-center rounded-full border border-danger/40 bg-background px-1 font-mono text-2xs font-semibold text-danger',
            collapsed ? 'absolute -top-0.5 -right-0.5' : 'ml-auto'
          )}
          aria-label={`${item.badge} unread`}
        >
          {item.badge}
        </span>
      )}

      {collapsed && (
        <div className="pointer-events-none absolute left-full ml-3 hidden rounded-md border border-border-primary bg-background px-2.5 py-1.5 text-xs font-medium text-foreground whitespace-nowrap shadow-sm group-hover:block z-50">
          {item.label}
        </div>
      )}
    </Link>
  )
}

export function Sidebar({ className }: SidebarProps) {
  const pathname = usePathname()
  const { sidebarCollapsed } = useUIStore()
  const { data: currentUser } = useCurrentUser()
  const role = currentUser?.role
  const [showSetu, setShowSetu] = useState(false)
  const activeAlertCount = useAlertStore(
    (s) => s.alerts.filter((a) => a.status === 'active').length
  )

  const navItems = NAV_ITEMS.filter((item) =>
    canAccessNavItem(currentUser?.role, item.href)
  ).map((item) =>
    item.href === '/app/alerts' ? { ...item, badge: activeAlertCount } : item
  )

  return (
    <aside
      className={cn(
        'relative flex flex-col overflow-hidden border-r border-border-secondary bg-background transition-all duration-200',
        sidebarCollapsed ? 'w-16' : 'w-56',
        className
      )}
      aria-label="Main navigation"
    >
      <div
        className={cn(
          'flex h-topbar items-center border-b border-border-secondary shrink-0',
          sidebarCollapsed ? 'justify-center px-2' : 'px-4 gap-2.5'
        )}
      >
        {!sidebarCollapsed ? (
          <div className="min-w-0 overflow-hidden">
            <p className="truncate font-display text-sm font-semibold text-foreground">MediSync AI</p>
            <p className="truncate text-xs text-tertiary">Clinical Intelligence</p>
          </div>
        ) : (
          <span className="font-display text-sm font-bold text-foreground" aria-hidden>M</span>
        )}
      </div>

      <div
        className={cn(
          'border-b border-border-secondary p-3',
          sidebarCollapsed && 'flex justify-center'
        )}
      >
        <Link
          href="/app/cases/new"
          className={cn(
            'flex items-center justify-center gap-2 btn-primary',
            sidebarCollapsed ? 'h-9 w-9 !px-0' : 'w-full'
          )}
          aria-label={sidebarCollapsed ? 'New Case' : undefined}
          title={sidebarCollapsed ? 'New Case' : undefined}
        >
          <Plus className="h-4 w-4 shrink-0" aria-hidden />
          {!sidebarCollapsed && 'New Case'}
        </Link>
      </div>

      {!sidebarCollapsed && (
        <div className="border-b border-border-secondary px-3 py-2.5">
          <button
            type="button"
            onClick={() =>
              window.dispatchEvent(new CustomEvent('medisync:open-command-palette'))
            }
            className="flex h-8 w-full cursor-pointer items-center gap-2 rounded-md border border-border-primary bg-background px-2.5 transition-colors duration-fast hover:border-foreground"
            aria-label="Search or jump to… (Cmd+K)"
          >
            <Search className="h-3.5 w-3.5 shrink-0 text-tertiary" aria-hidden />
            <span className="flex-1 truncate text-left text-xs text-tertiary">Search or jump to…</span>
            <kbd className="inline-flex shrink-0 items-center gap-px rounded border border-border-secondary px-1 py-0.5 text-[10px] leading-none text-tertiary">
              ⌘K
            </kbd>
          </button>
        </div>
      )}

      <nav className="flex-1 overflow-y-auto overflow-x-hidden py-3 space-y-4 px-2">
        {GROUPS.map((group) => {
          const items = navItems.filter((item) => item.group === group)
          return (
            <div key={group}>
              {!sidebarCollapsed && (
                <div className="mb-1.5 px-2">
                  <p className="text-[11px] font-medium uppercase tracking-[0.08em] text-tertiary">
                    {GROUP_LABELS[group]}
                  </p>
                </div>
              )}
              <ul className="space-y-0.5" role="list">
                {items.map((item) => (
                  <li key={item.href}>
                    <NavLink
                      item={item}
                      collapsed={sidebarCollapsed}
                      isActive={
                        item.href === '/app/dashboard'
                          ? pathname === '/app/dashboard'
                          : pathname.startsWith(item.href)
                      }
                    />
                  </li>
                ))}
              </ul>
            </div>
          )
        })}

        {(role === 'front_desk' || role === 'hospital_admin') && (
          <div>
            {!sidebarCollapsed && (
              <div className="mb-1.5 px-2">
                <p className="text-[11px] font-medium uppercase tracking-[0.08em] text-tertiary">
                  Booking
                </p>
              </div>
            )}
            <ul className="space-y-0.5" role="list">
              <li>
                <button
                  type="button"
                  onClick={() => setShowSetu(true)}
                  className={cn(
                    'group relative flex w-full items-center rounded-lg transition-colors duration-200',
                    sidebarCollapsed ? 'h-10 w-10 justify-center mx-auto' : 'h-8 px-3 gap-2.5',
                    'text-secondary hover:bg-surface-secondary hover:text-foreground'
                  )}
                  aria-label={sidebarCollapsed ? 'Call Setu' : undefined}
                  title={sidebarCollapsed ? 'Call Setu' : undefined}
                >
                  <Calendar
                    className={cn(
                      'shrink-0 text-tertiary group-hover:text-secondary',
                      sidebarCollapsed ? 'h-[18px] w-[18px]' : 'h-4 w-4'
                    )}
                    aria-hidden
                  />

                  {!sidebarCollapsed && (
                    <>
                      <span className="min-w-0 flex-1 truncate text-left text-sm font-medium">
                        Call Setu
                      </span>
                      <span className="ml-auto flex h-4 shrink-0 items-center justify-center rounded-full border border-primary/40 bg-background px-1.5 text-2xs font-semibold text-primary">
                        Booking
                      </span>
                    </>
                  )}

                  {sidebarCollapsed && (
                    <div className="pointer-events-none absolute left-full ml-3 hidden rounded-md border border-border-primary bg-background px-2.5 py-1.5 text-xs font-medium text-foreground whitespace-nowrap shadow-sm group-hover:block z-50">
                      Call Setu
                    </div>
                  )}
                </button>
              </li>
            </ul>
          </div>
        )}
      </nav>

      <div
        className={cn(
          'shrink-0 border-t border-border-secondary p-3',
          sidebarCollapsed ? 'flex justify-center' : ''
        )}
      >
        {sidebarCollapsed ? (
          <UserMenu />
        ) : (
          <div className="flex items-center gap-2.5">
            <UserMenu />
            <div className="min-w-0 flex-1">
              <p className="truncate text-xs font-semibold text-foreground">
                {currentUser?.name || currentUser?.email || 'Account'}
              </p>
              <p className="truncate text-[11px] text-tertiary">
                {(currentUser?.role && ROLE_LABEL[currentUser.role as OrgRole]) ?? currentUser?.role ?? 'Loading…'}
              </p>
            </div>
            <ChevronUp className="h-3.5 w-3.5 shrink-0 text-tertiary" aria-hidden />
          </div>
        )}
      </div>

      {showSetu && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-6">
          <div className="h-[600px] w-full max-w-3xl">
            <VoiceCallPanel agentPersona="appointment_taker" onEnd={() => setShowSetu(false)} />
          </div>
        </div>
      )}
    </aside>
  )
}
