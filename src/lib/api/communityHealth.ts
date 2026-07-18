import apiClient from './client'

export interface CommunityPatient {
  id: string
  name: string
  abhaId?: string
  village: string
  lastVisit: string
  riskLevel: string
}

export interface HomeVisit {
  id: string
  patientId: string
  patientName: string
  scheduledAt: string
  status: string
  purpose: string
}

export interface Referral {
  id: string
  patientId: string
  patientName: string
  facility: string
  reason: string
  status: string
  createdAt: string
}

export interface CommunityDashboard {
  patients: CommunityPatient[]
  homeVisits: HomeVisit[]
  referrals: Referral[]
}

export async function getCommunityDashboard(): Promise<CommunityDashboard> {
  const { data } = await apiClient.get<CommunityDashboard>('/community-health/dashboard')
  return data
}

export async function scheduleHomeVisit(payload: Partial<HomeVisit>): Promise<HomeVisit> {
  const { data } = await apiClient.post<HomeVisit>('/community-health/visits', payload)
  return data
}

export async function createReferral(payload: Partial<Referral>): Promise<Referral> {
  const { data } = await apiClient.post<Referral>('/community-health/referrals', payload)
  return data
}

export interface CompleteVisitVitals {
  bpSystolic?: number
  bpDiastolic?: number
  heartRate?: number
  temperature?: number
  spo2?: number
}

export interface CompleteVisitPayload {
  vitals: CompleteVisitVitals
  notes?: string
  vitalsRecorded: boolean
}

export async function completeHomeVisit(
  visitId: string,
  payload: CompleteVisitPayload
): Promise<HomeVisit> {
  const { data } = await apiClient.patch<HomeVisit>(
    `/community-health/visits/${visitId}/complete`,
    payload
  )
  return data
}

export async function captureCommunityVitals(
  payload: Record<string, unknown>
): Promise<unknown> {
  const { data } = await apiClient.post('/community-health/vitals', payload)
  return data
}
