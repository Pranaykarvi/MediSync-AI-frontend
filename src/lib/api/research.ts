import apiClient from './client'

export interface ResearchExport {
  id: string
  status: 'processing' | 'ready' | 'expired'
  createdAt: string
  records: number | null
  format?: string
  parameters?: string
}

const MOCK_EXPORTS: ResearchExport[] = [
  {
    id: 'EXP-001',
    status: 'ready',
    createdAt: new Date(Date.now() - 86400000 * 3).toISOString(),
    records: 2847,
    format: 'FHIR R4',
    parameters: 'Malaria + Pneumonia, 6 months',
  },
]

export async function getResearchExports(): Promise<ResearchExport[]> {
  try {
    const { data } = await apiClient.get<ResearchExport[]>('/research/exports')
    return data
  } catch {
    return MOCK_EXPORTS
  }
}

export async function createResearchExport(payload: Record<string, unknown>): Promise<ResearchExport> {
  try {
    const { data } = await apiClient.post<ResearchExport>('/research/exports', payload)
    return data
  } catch {
    return {
      id: `EXP-${Date.now()}`,
      status: 'processing',
      createdAt: new Date().toISOString(),
      records: null,
      format: String(payload.format ?? 'csv'),
      parameters: String(payload.parameters ?? 'Custom export'),
    }
  }
}
