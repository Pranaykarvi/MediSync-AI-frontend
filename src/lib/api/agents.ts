import apiClient from './client'
import type { AgentOutput, AgentId } from '@/types/agent'
import { getCaseById } from '@/lib/mock/cases'

export async function getAgentStatus(caseId: string): Promise<AgentOutput[]> {
  try {
    const { data } = await apiClient.get<AgentOutput[]>(
      `/cases/${caseId}/agents/status`
    )
    return data
  } catch {
    return getCaseById(caseId)?.agentOutputs ?? []
  }
}

export async function retriggerAgent(
  caseId: string,
  agentId: AgentId
): Promise<void> {
  try {
    await apiClient.post(`/cases/${caseId}/agents/${agentId}/retrigger`)
  } catch {
    // mock mode — no-op
  }
}
