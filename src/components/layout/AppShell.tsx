'use client'

import { useEffect } from 'react'
import { useUIStore } from '@/store/useUIStore'
import { Sidebar } from '@/components/layout/sidebar'
import { TopBar } from '@/components/layout/topbar'
import { MobileNav } from '@/components/layout/MobileNav'

export interface AppShellProps {
  children: React.ReactNode
  pipelineIndicator?: React.ReactNode
  notificationCount?: number
}

export function AppShell({
  children,
  pipelineIndicator,
  notificationCount = 3,
}: AppShellProps) {
  const { setSidebarCollapsed } = useUIStore()

  useEffect(() => {
    const handleResize = () => {
      if (window.innerWidth < 768) {
        setSidebarCollapsed(true)
      }
    }

    handleResize()
    window.addEventListener('resize', handleResize)
    return () => window.removeEventListener('resize', handleResize)
  }, [setSidebarCollapsed])

  return (
    <div className="flex h-screen overflow-hidden bg-background">
      <Sidebar className="hidden md:flex flex-col shrink-0 h-full z-20" />

      <div className="flex flex-1 flex-col overflow-hidden min-w-0">
        <TopBar
          pipelineIndicator={pipelineIndicator}
          notificationCount={notificationCount}
        />

        {/* Non-dismissible AI disclaimer — always visible, never interactive */}
        <div
          className="flex h-7 shrink-0 items-center justify-center border-b border-border-secondary bg-surface-secondary px-4"
          role="status"
          aria-label="AI disclaimer"
        >
          <span className="text-[11px] text-tertiary">
            AI-assisted clinical decision support — always verify findings with independent clinical judgment
          </span>
        </div>

        <main
          className="workspace-main flex-1 overflow-y-auto pb-16 md:pb-0"
          id="main-content"
          tabIndex={-1}
        >
          <div className="app-shell-content mx-auto w-full max-w-[var(--content-max-width)] px-4 py-6 sm:px-8 sm:py-8 lg:px-10">
            {children}
          </div>
        </main>
      </div>

      <MobileNav />
    </div>
  )
}
