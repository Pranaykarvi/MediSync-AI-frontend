import apiClient from './client'
import type { Prescription, PrescribedDrug } from '@/types/prescription'
import { mockPrescriptions } from '@/lib/mock'

// ── Local Types ──────────────────────────────────────────────────────────────

export interface CreatePrescriptionInput {
  caseId: string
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
  try {
    const { data } = await apiClient.get<Prescription[]>('/prescriptions', {
      params: filters,
    })
    return data
  } catch {
    let results = [...mockPrescriptions]
    if (filters?.patientId) {
      results = results.filter((p) => p.patientId === filters.patientId)
    }
    if (filters?.status) {
      results = results.filter((p) => p.status === filters.status)
    }
    return results
  }
}

export async function getPrescription(id: string): Promise<Prescription> {
  try {
    const { data } = await apiClient.get<Prescription>(`/prescriptions/${id}`)
    return data
  } catch {
    const prescription = mockPrescriptions.find((p) => p.id === id)
    return prescription ?? { ...mockPrescriptions[0], id }
  }
}

export async function createPrescription(
  data: CreatePrescriptionInput
): Promise<Prescription> {
  try {
    const { data: created } = await apiClient.post<Prescription>('/prescriptions', data)
    return created
  } catch {
    const newPrescription: Prescription = {
      id: `RX-${Date.now()}`,
      caseId: data.caseId,
      patientId: data.patientId,
      patientName: 'Patient',
      doctorId: data.doctorId,
      doctorName: data.doctorName,
      diagnosisIcdCode: data.diagnosisIcdCode,
      diagnosisName: data.diagnosisName,
      drugs: data.drugs,
      issuedAt: new Date().toISOString(),
      validUntil: new Date(Date.now() + 30 * 86400000).toISOString(),
      status: 'active',
      qrCodeData: `QR-RX-${Date.now()}`,
    }
    return newPrescription
  }
}
