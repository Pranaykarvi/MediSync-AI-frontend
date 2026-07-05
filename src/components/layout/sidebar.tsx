'use client'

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
  Building2,
  Settings,
  Shield,
  FlaskConical,
  ChevronUp,
  Plus,
  Search,
} from 'lucide-react'
import { cn } from '@/lib/utils'
import { useUIStore } from '@/store/useUIStore'
import { useAlertStore } from '@/store/useAlertStore'
import { UserMenu } from '@/components/layout/user-menu'

interface NavItem {
  href: string
  label: string
  icon: React.ElementType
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
        'group relative flex items-center rounded-[7px] transition-colors duration-fast',
        collapsed ? 'h-10 w-10 justify-center mx-auto' : 'h-[34px] px-3 gap-2.5',
        isActive
          ? 'bg-primary-muted text-primary'
          : 'text-text-secondary hover:text-text-primary hover:bg-bg-hover'
      )}
      aria-current={isActive ? 'page' : undefined}
      aria-label={collapsed ? item.label : undefined}
      title={collapsed ? item.label : undefined}
    >
      {isActive && (
        <span
          className="absolute left-0 top-1/2 -translate-y-1/2 w-0.5 h-5 rounded-r bg-primary"
          aria-hidden
        />
      )}

      <Icon
        className={cn(
          'shrink-0',
          collapsed ? 'h-[18px] w-[18px]' : 'h-4 w-4',
          isActive ? 'text-primary' : 'text-text-muted group-hover:text-text-secondary'
        )}
        aria-hidden
      />

      {!collapsed && (
        <span className="min-w-0 flex-1 truncate text-sm font-medium">{item.label}</span>
      )}

      {item.badge !== undefined && item.badge > 0 && (
        <span
          className={cn(
            'flex h-4 min-w-4 shrink-0 items-center justify-center rounded-full bg-danger px-1 text-2xs font-semibold text-text-primary',
            collapsed ? 'absolute -top-0.5 -right-0.5' : 'ml-auto'
          )}
          aria-label={`${item.badge} unread`}
        >
          {item.badge}
        </span>
      )}

      {collapsed && (
        <div className="pointer-events-none absolute left-full ml-3 hidden rounded-md border border-border-subtle bg-bg-overlay px-2.5 py-1.5 text-xs font-medium text-text-primary whitespace-nowrap shadow-elevated group-hover:block z-50">
          {item.label}
        </div>
      )}
    </Link>
  )
}

export function Sidebar({ className }: SidebarProps) {
  const pathname = usePathname()
  const { sidebarCollapsed } = useUIStore()
  const activeAlertCount = useAlertStore(
    (s) => s.alerts.filter((a) => a.status === 'active').length
  )

  const navItems = NAV_ITEMS.map((item) =>
    item.href === '/app/alerts' ? { ...item, badge: activeAlertCount } : item
  )

  return (
    <aside
      className={cn(
        'relative flex flex-col overflow-hidden border-r border-border-subtle/50 transition-[width] duration-slow ease-smooth',
        sidebarCollapsed ? 'w-sidebar-collapsed' : 'w-sidebar',
        className
      )}
      style={{
        background: 'linear-gradient(180deg, var(--bg-surface) 0%, color-mix(in srgb, var(--bg-surface) 92%, var(--bg-base)) 100%)',
      }}
      aria-label="Main navigation"
    >
      <div
        className={cn(
          'flex h-topbar items-center border-b border-border-subtle shrink-0',
          sidebarCollapsed ? 'justify-center px-2' : 'px-4 gap-2.5'
        )}
      >
        <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-primary shadow-glow-primary">
          <span className="text-xs font-bold text-text-inverse">M</span>
        </div>
        {!sidebarCollapsed && (
          <div className="min-w-0 overflow-hidden">
            <p className="truncate text-sm font-semibold text-text-primary">MediSync AI</p>
            <p className="truncate text-xs text-text-muted">Clinical Intelligence</p>
          </div>
        )}
      </div>

      <div
        className={cn(
          'border-b border-border-subtle p-3',
          sidebarCollapsed && 'flex justify-center'
        )}
      >
        <Link
          href="/app/cases/new"
          className={cn(
            'flex items-center justify-center gap-2 rounded-lg btn-primary transition-colors duration-fast',
            sidebarCollapsed ? 'h-9 w-9 !px-0' : 'w-full'
          )}
          aria-label={sidebarCollapsed ? 'New Case' : undefined}
          title={sidebarCollapsed ? 'New Case' : undefined}
        >
          <Plus className="h-4 w-4 shrink-0" aria-hidden />
          {!sidebarCollapsed && 'New Case'}
        </Link>
      </div>

      {/* Search — click-target for Cmd+K */}
      {!sidebarCollapsed && (
        <div className="border-b border-border-subtle px-3 py-2.5">
          <div
            className="flex h-8 cursor-default items-center gap-2 rounded-md border border-border-subtle bg-bg-base px-2.5 transition-colors duration-fast hover:border-border-strong"
            role="button"
            tabIndex={0}
            aria-label="Search or jump to… (Cmd+K)"
          >
            <Search className="h-3.5 w-3.5 shrink-0 text-text-muted" aria-hidden />
            <span className="flex-1 truncate text-xs text-text-muted">Search or jump to…</span>
            <kbd className="inline-flex shrink-0 items-center gap-px rounded border border-border-subtle px-1 py-0.5 font-mono text-[10px] leading-none text-text-muted">
              ⌘K
            </kbd>
          </div>
        </div>
      )}

      <nav className="flex-1 overflow-y-auto overflow-x-hidden py-3 space-y-4 px-2">
        {GROUPS.map((group) => {
          const items = navItems.filter((item) => item.group === group)
          return (
            <div key={group}>
              {!sidebarCollapsed && (
                <div className="mb-1.5 flex items-center gap-2 px-2">
                  <p className="text-[9px] font-bold uppercase tracking-[0.18em] text-text-muted">
                    {GROUP_LABELS[group]}
                  </p>
                  <span className="h-px flex-1 bg-border-subtle/60" />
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
      </nav>

      <div
        className={cn(
          'shrink-0 border-t border-border-subtle p-3',
          sidebarCollapsed ? 'flex justify-center' : ''
        )}
      >
        {sidebarCollapsed ? (
          <UserMenu />
        ) : (
          <div className="flex items-center gap-2.5">
            <UserMenu />
            <div className="min-w-0 flex-1">
              <p className="truncate text-xs font-semibold text-text-primary">
                Dr. Account
              </p>
              <p className="truncate text-[11px] text-text-muted">Physician</p>
            </div>
            <ChevronUp className="h-3.5 w-3.5 shrink-0 text-text-muted" aria-hidden />
          </div>
        )}
      </div>
    </aside>
  )
}
