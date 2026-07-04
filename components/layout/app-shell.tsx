'use client'

import { useState, useEffect } from 'react'
import { Sidebar } from './sidebar'
import { TopBar } from './topbar'
import { cn } from '@/lib/utils/cn'

interface AppShellProps {
  children: React.ReactNode
}

export function AppShell({ children }: AppShellProps) {
  const [collapsed, setCollapsed] = useState(false)
  const [isMobile, setIsMobile] = useState(false)

  useEffect(() => {
    const check = () => {
      const mobile = window.innerWidth < 768
      setIsMobile(mobile)
      if (mobile) setCollapsed(true)
    }
    check()
    window.addEventListener('resize', check)
    return () => window.removeEventListener('resize', check)
  }, [])

  return (
    <div className="flex h-screen overflow-hidden bg-[var(--color-bg-base)]">
      {/* Sidebar — hidden on mobile */}
      <Sidebar
        collapsed={collapsed}
        onToggle={() => setCollapsed((c) => !c)}
        className={cn('hidden md:flex flex-col shrink-0 h-full z-20')}
      />

      {/* Main content */}
      <div className="flex flex-1 flex-col overflow-hidden min-w-0">
        <TopBar pipelineActive={false} notificationCount={3} />

        <main
          className="flex-1 overflow-y-auto"
          id="main-content"
          tabIndex={-1}
        >
          <div className="mx-auto max-w-[1440px] p-6">
            {children}
          </div>
        </main>
      </div>

      {/* Mobile bottom navigation */}
      <nav
        className="fixed bottom-0 left-0 right-0 z-30 flex border-t border-[var(--color-border)] bg-[var(--color-bg-surface)] md:hidden"
        aria-label="Mobile navigation"
      >
        {[
          { href: '/app/dashboard', label: 'Home', icon: '⊞' },
          { href: '/app/cases',     label: 'Cases', icon: '📁' },
          { href: '/app/patients',  label: 'Patients', icon: '👤' },
          { href: '/app/alerts',    label: 'Alerts', icon: '🔔' },
          { href: '/app/settings',  label: 'Settings', icon: '⚙' },
        ].map((item) => (
          <a
            key={item.href}
            href={item.href}
            className="flex flex-1 flex-col items-center justify-center gap-0.5 py-2 text-[var(--color-text-muted)] hover:text-[var(--color-primary)] transition-colors"
            aria-label={item.label}
          >
            <span className="text-lg leading-none">{item.icon}</span>
            <span className="text-xs">{item.label}</span>
          </a>
        ))}
      </nav>
    </div>
  )
}
