import apiClient from './client'
import type { Patient } from '@/types/patient'
import type { Vitals } from '@/types/case'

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

export async function getPatientVitals(patientId: string): Promise<Vitals[]> {
  const { data } = await apiClient.get<Vitals[]>(`/patients/${patientId}/vitals`)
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
