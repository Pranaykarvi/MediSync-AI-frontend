import apiClient from './client'
import type { AgentOutput, AgentId } from '@/types/case'
import { mockCase } from '@/lib/mock'

export async function getAgentStatus(caseId: string): Promise<AgentOutput[]> {
  try {
    const { data } = await apiClient.get<AgentOutput[]>(
      `/cases/${caseId}/agents/status`
    )
    return data
  } catch {
    return mockCase.agentOutputs
  }
}

export async function retriggerAgent(
  caseId: string,
  agentId: AgentId
): Promise<void> {
  try {
    await apiClient.post(`/cases/${caseId}/agents/${agentId}/retrigger`)
  } catch {
    // Silently swallow in mock mode — the caller should poll getAgentStatus
  }
}
