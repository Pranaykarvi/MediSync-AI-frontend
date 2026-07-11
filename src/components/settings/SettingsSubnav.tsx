'use client'

import Link from 'next/link'
import {
  Bell,
  Building2,
  CreditCard,
  Database,
  Globe,
  Shield,
  Stethoscope,
  User,
} from 'lucide-react'
import { useCurrentUser } from '@/hooks/useCurrentUser'
import { canAccessNavItem } from '@/lib/permissions'
import { cn } from '@/lib/utils/cn'

export type SettingsSectionId =
  | 'profile'
  | 'notifications'
  | 'language'
  | 'specialty'
  | 'ehr'
  | 'abdm'
  | 'billing'

const PERSONAL_SECTIONS: { id: SettingsSectionId; label: string; icon: React.ReactNode }[] = [
  { id: 'profile', label: 'Profile', icon: <User className="h-4 w-4" /> },
  { id: 'notifications', label: 'Notifications', icon: <Bell className="h-4 w-4" /> },
  { id: 'language', label: 'Language', icon: <Globe className="h-4 w-4" /> },
  { id: 'specialty', label: 'Specialty', icon: <Stethoscope className="h-4 w-4" /> },
  { id: 'ehr', label: 'EHR', icon: <Database className="h-4 w-4" /> },
  { id: 'abdm', label: 'ABDM', icon: <Shield className="h-4 w-4" /> },
  { id: 'billing', label: 'Billing', icon: <CreditCard className="h-4 w-4" /> },
]

const itemClass = (active: boolean) =>
  cn(
    'flex w-full items-center gap-2 rounded-lg px-3 py-2.5 text-left text-sm font-medium transition-colors',
    active
      ? 'bg-surface-secondary text-primary'
      : 'text-tertiary hover:bg-surface-secondary hover:text-secondary'
  )

interface SettingsSubnavProps {
  /** Active personal section when on /app/settings */
  activeSection?: SettingsSectionId
  onSectionChange?: (id: SettingsSectionId) => void
  /** When true, Organization is highlighted (on /app/settings/organization) */
  organizationActive?: boolean
}

export function SettingsSubnav({
  activeSection,
  onSectionChange,
  organizationActive = false,
}: SettingsSubnavProps) {
  const { data: currentUser } = useCurrentUser()
  const showOrganization = canAccessNavItem(currentUser?.role, '/app/settings/organization')

  return (
    <nav className="space-y-1 lg:sticky lg:top-6 lg:self-start">
      {PERSONAL_SECTIONS.map((section) => {
        const active = !organizationActive && activeSection === section.id
        if (onSectionChange) {
          return (
            <button
              key={section.id}
              type="button"
              onClick={() => onSectionChange(section.id)}
              className={itemClass(active)}
            >
              {section.icon}
              {section.label}
            </button>
          )
        }
        return (
          <Link
            key={section.id}
            href="/app/settings"
            className={itemClass(active)}
          >
            {section.icon}
            {section.label}
          </Link>
        )
      })}

      {showOrganization && (
        <Link
          href="/app/settings/organization"
          className={itemClass(organizationActive)}
        >
          <Building2 className="h-4 w-4" />
          Organization
        </Link>
      )}
    </nav>
  )
}
