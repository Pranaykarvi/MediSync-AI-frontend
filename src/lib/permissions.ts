import type { OrgRole } from '@/types/user'

export type AppRoute =
  | '/app/dashboard'
  | '/app/cases'
  | '/app/cases/new'
  | '/app/patients'
  | '/app/alerts'
  | '/app/prescriptions'
  | '/app/telemedicine'
  | '/app/operations'
  | '/app/community-health'
  | '/app/analytics'
  | '/app/audit-log'
  | '/app/research'
  | '/app/settings'
  | '/app/settings/organization'

export type AccessLevel = 'yes' | 'no' | 'limited' | 'view'

const MATRIX: Record<AppRoute, Record<OrgRole, AccessLevel>> = {
  '/app/dashboard': {
    hospital_admin: 'yes',
    doctor: 'yes',
    nurse: 'yes',
    front_desk: 'limited',
    community_health_worker: 'no',
  },
  '/app/cases': {
    hospital_admin: 'yes',
    doctor: 'yes',
    nurse: 'yes',
    front_desk: 'no',
    community_health_worker: 'no',
  },
  '/app/cases/new': {
    hospital_admin: 'yes',
    doctor: 'yes',
    nurse: 'yes',
    front_desk: 'no',
    community_health_worker: 'no',
  },
  '/app/patients': {
    hospital_admin: 'yes',
    doctor: 'yes',
    nurse: 'yes',
    front_desk: 'limited',
    community_health_worker: 'no',
  },
  '/app/alerts': {
    hospital_admin: 'yes',
    doctor: 'yes',
    nurse: 'yes',
    front_desk: 'no',
    community_health_worker: 'no',
  },
  '/app/prescriptions': {
    hospital_admin: 'yes',
    doctor: 'yes',
    nurse: 'view',
    front_desk: 'no',
    community_health_worker: 'no',
  },
  '/app/telemedicine': {
    hospital_admin: 'yes',
    doctor: 'yes',
    nurse: 'no',
    front_desk: 'limited',
    community_health_worker: 'no',
  },
  '/app/operations': {
    hospital_admin: 'yes',
    doctor: 'view',
    nurse: 'yes',
    front_desk: 'yes',
    community_health_worker: 'no',
  },
  '/app/community-health': {
    hospital_admin: 'yes',
    doctor: 'no',
    nurse: 'no',
    front_desk: 'no',
    community_health_worker: 'yes',
  },
  '/app/analytics': {
    hospital_admin: 'yes',
    doctor: 'limited',
    nurse: 'no',
    front_desk: 'no',
    community_health_worker: 'no',
  },
  '/app/audit-log': {
    hospital_admin: 'yes',
    doctor: 'no',
    nurse: 'no',
    front_desk: 'no',
    community_health_worker: 'no',
  },
  '/app/research': {
    hospital_admin: 'yes',
    doctor: 'no',
    nurse: 'no',
    front_desk: 'no',
    community_health_worker: 'no',
  },
  '/app/settings': {
    hospital_admin: 'yes',
    doctor: 'yes',
    nurse: 'yes',
    front_desk: 'yes',
    community_health_worker: 'yes',
  },
  '/app/settings/organization': {
    hospital_admin: 'yes',
    doctor: 'no',
    nurse: 'no',
    front_desk: 'no',
    community_health_worker: 'no',
  },
}

export function canAccessRoute(role: OrgRole | string | undefined, path: string): boolean {
  if (!role) return true // dev fallback

  const normalized = path.split('?')[0] ?? path

  if (normalized.startsWith('/app/cases/') && normalized !== '/app/cases/new') {
    return MATRIX['/app/cases'][role as OrgRole] !== 'no'
  }

  if (normalized.startsWith('/app/patients/')) {
    return MATRIX['/app/patients'][role as OrgRole] !== 'no'
  }

  const route = Object.keys(MATRIX).find(
    (r) => normalized === r || normalized.startsWith(`${r}/`)
  ) as AppRoute | undefined

  if (!route) return true

  const level = MATRIX[route][role as OrgRole]
  return level !== 'no'
}

export function canAccessNavItem(role: OrgRole | string | undefined, href: string): boolean {
  return canAccessRoute(role, href)
}
