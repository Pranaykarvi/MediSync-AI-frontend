export type OrgRole =
  | 'hospital_admin'
  | 'doctor'
  | 'nurse'
  | 'front_desk'
  | 'community_health_worker'

export type UserRole = OrgRole | 'admin' | 'asha_worker' | 'specialist'

export type OrgMemberStatus = 'invited' | 'active' | 'disabled'

export type OrgType = 'rural_phc' | 'district_hospital' | 'clinic' | 'multi_specialty'

export type OrgTier = 'rural' | 'urban' | 'semi-urban'

export type SubscriptionPlan = 'free' | 'clinic' | 'enterprise'

export interface User {
  id: string
  clerkId: string
  email: string
  name: string
  role: UserRole
  specialty?: string
  orgId: string
  organizationId?: string
  isActive: boolean
  mustResetPassword?: boolean
  memberStatus?: OrgMemberStatus
  createdAt: string
}

export interface OrganizationMember {
  id: string
  organizationId: string
  clerkUserId: string
  email: string
  name?: string
  specialization?: string
  role: OrgRole
  status: OrgMemberStatus
  mustResetPassword: boolean
  invitedBy?: string
  invitedAt: string
  activatedAt?: string
  createdAt: string
  updatedAt: string
}

export interface Organization {
  id: string
  name: string
  type: OrgType
  district: string
  state: string
  pincode: string
  tier: OrgTier
  subscriptionPlan: SubscriptionPlan
}

export interface DemoRequestPayload {
  hospitalName: string
  contactName: string
  contactEmail: string
  contactPhone?: string
  tierInterest?: 'rural' | 'semi-urban' | 'urban'
  message?: string
  website?: string
}
