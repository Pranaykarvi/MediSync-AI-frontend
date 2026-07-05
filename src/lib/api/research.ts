import apiClient from './client'

export interface ResearchExport {
  id: string
  status: 'processing' | 'ready' | 'expired'
  createdAt: string
  records: number | null
  format?: string
  parameters?: string
}

export async function getResearchExports(): Promise<ResearchExport[]> {
  const { data } = await apiClient.get<ResearchExport[]>('/research/exports')
  return data
}

export async function createResearchExport(
  payload: Record<string, unknown>
): Promise<ResearchExport> {
  const { data } = await apiClient.post<ResearchExport>('/research/exports', payload)
  return data
}
