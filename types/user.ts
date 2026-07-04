export type UserRole = 'admin' | 'doctor' | 'nurse' | 'asha_worker' | 'specialist'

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
  isActive: boolean
  createdAt: string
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
