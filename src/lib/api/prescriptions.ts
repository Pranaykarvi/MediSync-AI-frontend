import apiClient from './client'
import type { Prescription, PrescribedDrug } from '@/types/prescription'

// ── Local Types ──────────────────────────────────────────────────────────────

export interface CreatePrescriptionInput {
  caseId?: string
  patientId: string
  doctorId: string
  doctorName: string
  diagnosisIcdCode: string
  diagnosisName: string
  drugs: PrescribedDrug[]
}

// ── API Methods ──────────────────────────────────────────────────────────────

export async function getPrescriptions(filters?: {
  patientId?: string
  status?: string
}): Promise<Prescription[]> {
  const { data } = await apiClient.get<Prescription[]>('/prescriptions', {
    params: filters,
  })
  return data
}

export async function getPrescription(id: string): Promise<Prescription> {
  const { data } = await apiClient.get<Prescription>(`/prescriptions/${id}`)
  return data
}

export async function createPrescription(
  input: CreatePrescriptionInput
): Promise<Prescription> {
  const { data } = await apiClient.post<Prescription>('/prescriptions', input)
  return data
}
