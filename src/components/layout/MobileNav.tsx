'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import {
  LayoutDashboard,
  FolderOpen,
  Users,
  Bell,
  Settings,
} from 'lucide-react'
import { cn } from '@/lib/utils'

const NAV_ITEMS = [
  { href: '/app/dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { href: '/app/cases', label: 'Cases', icon: FolderOpen },
  { href: '/app/patients', label: 'Patients', icon: Users },
  { href: '/app/alerts', label: 'Alerts', icon: Bell },
  { href: '/app/settings', label: 'Settings', icon: Settings },
] as const

export interface MobileNavProps {
  className?: string
}

export function MobileNav({ className }: MobileNavProps) {
  const pathname = usePathname()

  return (
    <nav
      className={cn(
        'fixed bottom-0 left-0 right-0 z-30 flex border-t border-border-subtle bg-bg-surface md:hidden',
        className
      )}
      aria-label="Mobile navigation"
    >
      {NAV_ITEMS.map((item) => {
        const Icon = item.icon
        const isActive =
          item.href === '/app/dashboard'
            ? pathname === '/app/dashboard'
            : pathname.startsWith(item.href)

        return (
          <Link
            key={item.href}
            href={item.href}
            className={cn(
              'flex flex-1 flex-col items-center justify-center gap-0.5 py-2 transition-colors duration-fast',
              isActive
                ? 'text-primary'
                : 'text-text-muted hover:text-text-secondary'
            )}
            aria-current={isActive ? 'page' : undefined}
            aria-label={item.label}
          >
            <Icon className="h-5 w-5" aria-hidden />
            <span className="text-2xs font-medium">{item.label}</span>
          </Link>
        )
      })}
    </nav>
  )
}
