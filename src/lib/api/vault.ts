import apiClient from './client'

export interface VaultDocumentStatus {
  documentId: string
  fileName: string
  caseId?: string
  embeddingStatus: 'pending' | 'indexed' | 'failed'
  chunkCount: number
  ocrTextPreview?: string
}

export interface ConversationMemorySummary {
  id: string
  summaryText: string
  keyFacts?: Record<string, unknown>
  sourceSessionId?: string
  createdAt: string
}

export interface PatientVaultOverview {
  documents: VaultDocumentStatus[]
  conversationMemories: ConversationMemorySummary[]
}

export async function getPatientVault(patientId: string): Promise<PatientVaultOverview> {
  const { data } = await apiClient.get<PatientVaultOverview>(`/patients/${patientId}/vault`)
  return data
}

export async function indexPatientVault(patientId: string): Promise<{ indexed: number }> {
  const { data } = await apiClient.post<{ indexed: number }>(`/patients/${patientId}/vault/index`)
  return data
}
