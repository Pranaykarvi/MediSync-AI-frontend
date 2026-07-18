import apiClient from './client'
import type {
  HealthEventType,
  HealthRecordEvent,
  HealthSummary,
  Patient,
} from '@/types/patient'
import type { CaseListItem, Vitals } from '@/types/case'

export async function getPatients(search?: string): Promise<Patient[]> {
  const { data } = await apiClient.get<Patient[]>('/patients', {
    params: search ? { search } : undefined,
  })
  return data
}

export async function getPatient(id: string): Promise<Patient> {
  const { data } = await apiClient.get<Patient>(`/patients/${id}`)
  return data
}

export async function getPatientCases(patientId: string): Promise<CaseListItem[]> {
  const { data } = await apiClient.get<CaseListItem[]>(`/patients/${patientId}/cases`)
  return data
}

export async function getPatientVitals(patientId: string): Promise<Vitals[]> {
  const { data } = await apiClient.get<Vitals[]>(`/patients/${patientId}/vitals`)
  return data
}

export interface HealthTimelineOptions {
  limit?: number
  offset?: number
  eventTypes?: HealthEventType[]
}

export async function getHealthTimeline(
  patientId: string,
  opts?: HealthTimelineOptions
): Promise<HealthRecordEvent[]> {
  const { data } = await apiClient.get<HealthRecordEvent[]>(
    `/patients/${patientId}/health-timeline`,
    {
      params: {
        ...(opts?.limit !== undefined ? { limit: opts.limit } : undefined),
        ...(opts?.offset !== undefined ? { offset: opts.offset } : undefined),
        ...(opts?.eventTypes?.length
          ? { eventTypes: opts.eventTypes.join(',') }
          : undefined),
      },
    }
  )
  return data
}

export async function getHealthSummary(patientId: string): Promise<HealthSummary> {
  const { data } = await apiClient.get<HealthSummary>(
    `/patients/${patientId}/health-summary`
  )
  return data
}

export async function lookupAbha(abhaId: string): Promise<Patient | null> {
  try {
    const { data } = await apiClient.get<Patient>(`/patients/abha/${abhaId}`)
    return data
  } catch {
    // 404 → no patient with that ABHA ID
    return null
  }
}
