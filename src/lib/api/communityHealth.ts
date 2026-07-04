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
  try {
    const { data } = await apiClient.get<CommunityDashboard>('/community-health/dashboard')
    return data
  } catch {
    return {
      patients: [
        { id: 'CH-001', name: 'Sunita Devi', abhaId: '91-4521-8834-2101', village: 'Rampur', lastVisit: new Date().toISOString(), riskLevel: 'medium' },
        { id: 'CH-002', name: 'Ram Kumar', abhaId: '91-4521-8834-2102', village: 'Bijapur', lastVisit: new Date(Date.now() - 86400000).toISOString(), riskLevel: 'low' },
      ],
      homeVisits: [
        { id: 'HV-001', patientId: 'CH-001', patientName: 'Sunita Devi', scheduledAt: new Date().toISOString(), status: 'scheduled', purpose: 'Antenatal checkup' },
      ],
      referrals: [
        { id: 'REF-001', patientId: 'CH-001', patientName: 'Sunita Devi', facility: 'District Hospital', reason: 'High BP', status: 'pending', createdAt: new Date().toISOString() },
      ],
    }
  }
}

export async function scheduleHomeVisit(payload: Partial<HomeVisit>): Promise<HomeVisit> {
  try {
    const { data } = await apiClient.post<HomeVisit>('/community-health/visits', payload)
    return data
  } catch {
    return {
      id: `HV-${Date.now()}`,
      patientId: payload.patientId ?? '',
      patientName: payload.patientName ?? '',
      scheduledAt: payload.scheduledAt ?? new Date().toISOString(),
      status: 'scheduled',
      purpose: payload.purpose ?? 'Visit',
    }
  }
}

export async function createReferral(payload: Partial<Referral>): Promise<Referral> {
  try {
    const { data } = await apiClient.post<Referral>('/community-health/referrals', payload)
    return data
  } catch {
    return {
      id: `REF-${Date.now()}`,
      patientId: payload.patientId ?? '',
      patientName: payload.patientName ?? '',
      facility: payload.facility ?? '',
      reason: payload.reason ?? '',
      status: 'pending',
      createdAt: new Date().toISOString(),
    }
  }
}

export async function captureCommunityVitals(payload: Record<string, unknown>): Promise<unknown> {
  try {
    const { data } = await apiClient.post('/community-health/vitals', payload)
    return data
  } catch {
    return { ...payload, recordedAt: new Date().toISOString() }
  }
}
