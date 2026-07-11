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

export async function downloadResearchExport(id: string): Promise<void> {
  const { data } = await apiClient.get<Blob>(`/research/exports/${id}/download`, {
    responseType: 'blob',
  })
  const url = URL.createObjectURL(data)
  const a = document.createElement('a')
  a.href = url
  a.download = `${id}.csv`
  document.body.appendChild(a)
  a.click()
  a.remove()
  URL.revokeObjectURL(url)
}
