'use client'

import { cn } from '@/lib/utils/cn'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { motion, AnimatePresence } from 'framer-motion'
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
  ChevronLeft,
  ChevronRight,
  Plus,
} from 'lucide-react'
import { UserMenu } from '@/components/layout/user-menu'

interface NavItem {
  href: string
  label: string
  icon: React.ElementType
  badge?: number
  group?: string
}

const NAV_ITEMS: NavItem[] = [
  { href: '/app/dashboard',       label: 'Dashboard',       icon: LayoutDashboard, group: 'main' },
  { href: '/app/cases',           label: 'Cases',           icon: FolderOpen,       group: 'main' },
  { href: '/app/patients',        label: 'Patients',        icon: Users,            group: 'main' },
  { href: '/app/alerts',          label: 'Alerts',          icon: Bell,             group: 'main', badge: 3 },
  { href: '/app/analytics',       label: 'Analytics',       icon: BarChart3,        group: 'clinical' },
  { href: '/app/prescriptions',   label: 'Prescriptions',   icon: FileText,         group: 'clinical' },
  { href: '/app/telemedicine',    label: 'Telemedicine',    icon: Video,            group: 'clinical' },
  { href: '/app/community-health',label: 'Community',       icon: MapPin,           group: 'clinical' },
  { href: '/app/operations',      label: 'Operations',      icon: Building2,        group: 'admin' },
  { href: '/app/research',        label: 'Research',        icon: FlaskConical,     group: 'admin' },
  { href: '/app/audit-log',       label: 'Audit Log',       icon: Shield,           group: 'admin' },
  { href: '/app/settings',        label: 'Settings',        icon: Settings,         group: 'admin' },
]

const GROUP_LABELS: Record<string, string> = {
  main: 'Overview',
  clinical: 'Clinical',
  admin: 'Admin',
}

interface SidebarProps {
  collapsed: boolean
  onToggle: () => void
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
        'group relative flex items-center rounded-md transition-all duration-150',
        collapsed ? 'h-10 w-10 justify-center mx-auto' : 'h-9 px-3 gap-2.5',
        isActive
          ? 'bg-[var(--color-primary-glow)] text-[var(--color-primary)]'
          : 'text-[var(--color-text-secondary)] hover:text-[var(--color-text-primary)] hover:bg-[var(--color-bg-elevated)]'
      )}
      aria-current={isActive ? 'page' : undefined}
      aria-label={collapsed ? item.label : undefined}
      title={collapsed ? item.label : undefined}
    >
      {/* Active indicator */}
      {isActive && (
        <span
          className="absolute left-0 top-1/2 -translate-y-1/2 w-0.5 h-5 rounded-r bg-[var(--color-primary)]"
          aria-hidden
        />
      )}

      <Icon
        className={cn(
          'shrink-0 transition-colors',
          collapsed ? 'h-4.5 w-4.5' : 'h-4 w-4',
          isActive ? 'text-[var(--color-primary)]' : 'text-[var(--color-text-muted)] group-hover:text-[var(--color-text-secondary)]'
        )}
        style={{ width: collapsed ? 18 : 16, height: collapsed ? 18 : 16 }}
        aria-hidden
      />

      <AnimatePresence>
        {!collapsed && (
          <motion.span
            initial={{ opacity: 0, width: 0 }}
            animate={{ opacity: 1, width: 'auto' }}
            exit={{ opacity: 0, width: 0 }}
            className="text-sm font-medium whitespace-nowrap overflow-hidden"
          >
            {item.label}
          </motion.span>
        )}
      </AnimatePresence>

      {/* Badge */}
      {item.badge !== undefined && item.badge > 0 && (
        <span
          className={cn(
            'ml-auto flex h-4 min-w-4 items-center justify-center rounded-full bg-red-500 px-1 text-xs font-semibold text-white',
            collapsed && 'absolute -top-0.5 -right-0.5 ml-0'
          )}
          aria-label={`${item.badge} unread`}
        >
          {item.badge}
        </span>
      )}

      {/* Collapsed tooltip */}
      {collapsed && (
        <div className="pointer-events-none absolute left-full ml-2 hidden rounded-md border border-[var(--color-border)] bg-[var(--color-bg-elevated)] px-2 py-1 text-xs font-medium text-[var(--color-text-primary)] whitespace-nowrap shadow-lg group-hover:block z-50">
          {item.label}
        </div>
      )}
    </Link>
  )
}

export function Sidebar({ collapsed, onToggle, className }: SidebarProps) {
  const pathname = usePathname()

  const groups = ['main', 'clinical', 'admin']

  return (
    <aside
      className={cn(
        'relative flex flex-col border-r border-[var(--color-border)] bg-[var(--color-bg-surface)] transition-all duration-300 ease-in-out',
        collapsed ? 'w-16' : 'w-60',
        className
      )}
      aria-label="Main navigation"
    >
      {/* Logo */}
      <div
        className={cn(
          'flex h-14 items-center border-b border-[var(--color-border)] shrink-0',
          collapsed ? 'justify-center px-2' : 'px-4 gap-2.5'
        )}
      >
        <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-[var(--color-primary)]">
          <span className="text-xs font-bold text-white">M</span>
        </div>
        <AnimatePresence>
          {!collapsed && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="overflow-hidden"
            >
              <p className="text-sm font-semibold text-[var(--color-text-primary)] whitespace-nowrap">MediSync AI</p>
              <p className="text-xs text-[var(--color-text-muted)] whitespace-nowrap">Clinical Intelligence</p>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* New case quick action */}
      <div className={cn('p-3 border-b border-[var(--color-border-muted)]', collapsed && 'flex justify-center')}>
        <Link
          href="/app/cases/new"
          className={cn(
            'flex items-center justify-center gap-2 rounded-md bg-[var(--color-primary)] px-3 py-2 text-sm font-medium text-white hover:bg-[var(--color-primary-hover)] transition-colors',
            collapsed ? 'h-9 w-9' : 'w-full'
          )}
          aria-label={collapsed ? 'New Case' : undefined}
          title={collapsed ? 'New Case' : undefined}
        >
          <Plus className="h-4 w-4 shrink-0" aria-hidden />
          {!collapsed && 'New Case'}
        </Link>
      </div>

      {/* Navigation */}
      <nav className="flex-1 overflow-y-auto py-3 space-y-4 px-2">
        {groups.map((group) => {
          const items = NAV_ITEMS.filter((i) => i.group === group)
          return (
            <div key={group}>
              {!collapsed && (
                <p className="mb-1 px-2 text-xs font-semibold uppercase tracking-wider text-[var(--color-text-muted)]">
                  {GROUP_LABELS[group]}
                </p>
              )}
              <ul className="space-y-0.5" role="list">
                {items.map((item) => (
                  <li key={item.href}>
                    <NavLink
                      item={item}
                      collapsed={collapsed}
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

      {/* User section */}
      <div
        className={cn(
          'flex items-center border-t border-[var(--color-border)] p-3 shrink-0',
          collapsed ? 'justify-center' : 'gap-3'
        )}
      >
        <UserMenu />
        {!collapsed && (
          <div className="min-w-0 flex-1">
            <p className="truncate text-xs font-medium text-[var(--color-text-primary)]">Dr. Account</p>
            <p className="truncate text-xs text-[var(--color-text-muted)]">Physician</p>
          </div>
        )}
      </div>

      {/* Collapse toggle */}
      <button
        onClick={onToggle}
        className="absolute -right-3 top-16 z-10 flex h-6 w-6 items-center justify-center rounded-full border border-[var(--color-border)] bg-[var(--color-bg-elevated)] text-[var(--color-text-muted)] hover:text-[var(--color-text-primary)] hover:bg-[var(--color-bg-surface)] transition-colors shadow-md"
        aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
      >
        {collapsed ? (
          <ChevronRight className="h-3 w-3" aria-hidden />
        ) : (
          <ChevronLeft className="h-3 w-3" aria-hidden />
        )}
      </button>
    </aside>
  )
}
