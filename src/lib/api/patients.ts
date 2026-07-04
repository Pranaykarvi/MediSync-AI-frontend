import apiClient from './client'
import { mockPatients, getPatientById } from '@/lib/mock/patients'
import { mockCases } from '@/lib/mock/cases'
import type { Patient } from '@/types/patient'
import type { Vitals } from '@/types/case'

export async function getPatients(search?: string): Promise<Patient[]> {
  try {
    const { data } = await apiClient.get<Patient[]>('/patients', {
      params: search ? { search } : undefined,
    })
    return data
  } catch {
    if (!search) return mockPatients
    const q = search.toLowerCase()
    return mockPatients.filter(
      (p) =>
        p.name.toLowerCase().includes(q) ||
        p.id.toLowerCase().includes(q) ||
        p.abhaId?.toLowerCase().includes(q)
    )
  }
}

export async function getPatient(id: string): Promise<Patient> {
  try {
    const { data } = await apiClient.get<Patient>(`/patients/${id}`)
    return data
  } catch {
    const found = getPatientById(id)
    if (!found) throw new Error(`Patient ${id} not found`)
    return found
  }
}

export async function getPatientVitals(patientId: string): Promise<Vitals[]> {
  try {
    const { data } = await apiClient.get<Vitals[]>(`/patients/${patientId}/vitals`)
    return data
  } catch {
    const c = mockCases.find((item) => item.patientId === patientId)
    return c?.vitals ?? []
  }
}

export async function lookupAbha(abhaId: string): Promise<Patient | null> {
  try {
    const { data } = await apiClient.get<Patient>(`/patients/abha/${abhaId}`)
    return data
  } catch {
    return mockPatients.find((p) => p.abhaId === abhaId) ?? null
  }
}
