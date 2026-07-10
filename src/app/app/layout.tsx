import { AppShellClient } from '@/components/layout/AppShellClient'
import { AccessGate } from '@/components/auth/AccessGate'

export default function AuthenticatedLayout({ children }: { children: React.ReactNode }) {
  return (
    <AccessGate>
      <AppShellClient>{children}</AppShellClient>
    </AccessGate>
  )
}
