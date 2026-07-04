import { AppShellClient } from '@/components/layout/AppShellClient'

export default function AuthenticatedLayout({ children }: { children: React.ReactNode }) {
  return <AppShellClient>{children}</AppShellClient>
}
