import apiClient from './client'
import { mockCases, mockCaseListItems, getCaseById } from '@/lib/mock/cases'
import type { Case, CaseListItem } from '@/types/case'

export async function getCases(): Promise<CaseListItem[]> {
  try {
    const { data } = await apiClient.get<CaseListItem[]>('/cases')
    return data
  } catch {
    return mockCaseListItems
  }
}

export async function getCase(id: string): Promise<Case> {
  try {
    const { data } = await apiClient.get<Case>(`/cases/${id}`)
    return data
  } catch {
    const found = getCaseById(id)
    if (!found) throw new Error(`Case ${id} not found`)
    return found
  }
}

export async function createCase(payload: Partial<Case>): Promise<Case> {
  try {
    const { data } = await apiClient.post<Case>('/cases', payload)
    return data
  } catch {
    return { ...mockCases[0], ...payload, id: `CASE-${Date.now()}` } as Case
  }
}

export async function updateCase(id: string, updates: Partial<Case>): Promise<Case> {
  try {
    const { data } = await apiClient.put<Case>(`/cases/${id}`, updates)
    return data
  } catch {
    const found = getCaseById(id)
    if (!found) throw new Error(`Case ${id} not found`)
    return { ...found, ...updates }
  }
}

export async function triggerPipeline(caseId: string): Promise<{ jobId: string }> {
  try {
    const { data } = await apiClient.post<{ jobId: string }>(
      `/cases/${caseId}/pipeline/trigger`
    )
    return data
  } catch {
    return { jobId: `job-${caseId}-${Date.now()}` }
  }
}
