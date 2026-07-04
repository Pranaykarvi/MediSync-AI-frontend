import apiClient from './client'
import type { Patient, Vitals } from '@/types/patient'
import { mockPatients, mockVitals } from '@/lib/mock'

// ── Local Types ──────────────────────────────────────────────────────────────

export interface CreatePatientInput {
  name: string
  abhaId: string
  age: number
  gender: Patient['gender']
  dateOfBirth: string
  contact: string
  language: string
  location: Patient['location']
  chronicConditions: string[]
  allergies: string[]
  bloodGroup: string
}

// ── API Methods ──────────────────────────────────────────────────────────────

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
        p.abhaId.toLowerCase().includes(q) ||
        p.contact.includes(q)
    )
  }
}

export async function getPatient(id: string): Promise<Patient> {
  try {
    const { data } = await apiClient.get<Patient>(`/patients/${id}`)
    return data
  } catch {
    const patient = mockPatients.find((p) => p.id === id)
    return patient ?? { ...mockPatients[0], id }
  }
}

export async function createPatient(data: CreatePatientInput): Promise<Patient> {
  try {
    const { data: created } = await apiClient.post<Patient>('/patients', data)
    return created
  } catch {
    const newPatient: Patient = {
      id: `PAT-${Date.now()}`,
      ...data,
      totalCases: 0,
    }
    return newPatient
  }
}

export async function getPatientVitals(patientId: string): Promise<Vitals[]> {
  try {
    const { data } = await apiClient.get<Vitals[]>(`/patients/${patientId}/vitals`)
    return data
  } catch {
    return mockVitals.filter((v) => v.patientId === patientId)
  }
}

export async function addVitals(
  patientId: string,
  vitals: Omit<Vitals, 'id'>
): Promise<Vitals> {
  try {
    const { data } = await apiClient.post<Vitals>(`/patients/${patientId}/vitals`, vitals)
    return data
  } catch {
    return { id: `VIT-${Date.now()}`, ...vitals }
  }
}

export async function lookupAbha(abhaId: string): Promise<Patient | null> {
  try {
    const { data } = await apiClient.get<Patient>(`/patients/abha/${abhaId}`)
    return data
  } catch {
    const patient = mockPatients.find(
      (p) => p.abhaId.toLowerCase() === abhaId.toLowerCase()
    )
    return patient ?? null
  }
}
