import apiClient from './client'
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
