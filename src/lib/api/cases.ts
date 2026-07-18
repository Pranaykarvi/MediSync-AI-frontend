import apiClient from './client'
import axios from 'axios'
import type { Case, CaseListItem } from '@/types/case'

export async function getCases(): Promise<CaseListItem[]> {
  const { data } = await apiClient.get<CaseListItem[]>('/cases')
  return data
}

export async function getCase(id: string): Promise<Case> {
  const { data } = await apiClient.get<Case>(`/cases/${id}`)
  return data
}

export async function createCase(payload: Partial<Case>): Promise<Case> {
  const { data } = await apiClient.post<Case>('/cases', payload)
  return data
}

export async function updateCase(id: string, updates: Partial<Case>): Promise<Case> {
  const { data } = await apiClient.put<Case>(`/cases/${id}`, updates)
  return data
}

export async function triggerPipeline(caseId: string): Promise<{ jobId: string }> {
  const { data } = await apiClient.post<{ jobId: string }>(
    `/cases/${caseId}/pipeline/trigger`
  )
  return data
}

export async function uploadCaseDocument(
  caseId: string,
  file: File,
  description?: string
): Promise<unknown> {
  const body = new FormData()
  body.append('file', file)
  if (description) body.append('description', description)
  const { data } = await apiClient.post(`/cases/${caseId}/documents`, body, {
    headers: { 'Content-Type': 'multipart/form-data' },
  })
  return data
}

export async function getCaseDocumentFile(caseId: string, docId: string): Promise<Blob> {
  try {
    const { data } = await apiClient.get(`/cases/${caseId}/documents/${docId}/file`, {
      responseType: 'blob',
    })
    return data as Blob
  } catch (err) {
    if (axios.isAxiosError(err) && err.response?.data instanceof Blob) {
      const text = await err.response.data.text()
      try {
        const parsed = JSON.parse(text) as { error?: string; message?: string }
        throw new Error(parsed.error || parsed.message || 'Failed to load document')
      } catch (inner) {
        if (inner instanceof Error && !(inner instanceof SyntaxError)) throw inner
        throw new Error('Failed to load document')
      }
    }
    throw err
  }
}

export async function addCaseNote(
  caseId: string,
  content: string,
  authorName?: string
): Promise<unknown> {
  const { data } = await apiClient.post(`/cases/${caseId}/notes`, {
    content,
    authorName: authorName ?? 'Clinician',
  })
  return data
}

export async function exportCaseFhir(caseId: string): Promise<Blob> {
  const { data } = await apiClient.get(`/cases/${caseId}/fhir`, {
    responseType: 'blob',
  })
  return data as Blob
}

export interface NewLabResultPayload {
  testName: string
  value: string
  unit: string
  refLow: number
  refHigh: number
}

export async function addCaseLabs(
  caseId: string,
  labs: NewLabResultPayload[]
): Promise<unknown> {
  const { data } = await apiClient.post(`/cases/${caseId}/labs`, labs)
  return data
}

export interface NewVitalsPayload {
  bpSystolic: number
  bpDiastolic: number
  heartRate: number
  respiratoryRate: number
  temperatureCelsius: number
  spo2: number
  weightKg: number
  heightCm: number
  bmi: number
}

export async function addCaseVitals(
  caseId: string,
  vitals: NewVitalsPayload
): Promise<unknown> {
  const { data } = await apiClient.post(`/cases/${caseId}/vitals`, vitals)
  return data
}

export type DiagnosisDecision = 'accepted' | 'rejected' | 'modified'

export interface DiagnosisDecisionPayload {
  decision: DiagnosisDecision
  doctorNote?: string
  modifiedDiagnosis?: string
  overrideReasonCode?: string
  overrideReasonNote?: string
}

export async function updateDiagnosisDecision(
  caseId: string,
  dxId: string,
  payload: DiagnosisDecisionPayload
): Promise<Case> {
  const { data } = await apiClient.put<Case>(
    `/cases/${caseId}/differential/${dxId}`,
    payload
  )
  return data
}

export async function assignCaseDoctor(
  caseId: string,
  assignedDoctorId: string
): Promise<{ assignedDoctorId: string; assignedDoctorName: string }> {
  const { data } = await apiClient.post<{ assignedDoctorId: string; assignedDoctorName: string }>(
    `/cases/${caseId}/assign-doctor`,
    { assignedDoctorId }
  )
  return data
}
