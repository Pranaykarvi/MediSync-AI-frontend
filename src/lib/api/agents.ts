import apiClient from './client'
import type { AgentOutput, AgentId } from '@/types/agent'

export async function getAgentStatus(caseId: string): Promise<AgentOutput[]> {
  const { data } = await apiClient.get<AgentOutput[]>(`/cases/${caseId}/agents/status`)
  return data
}

export async function retriggerAgent(caseId: string, agentId: AgentId): Promise<void> {
  await apiClient.post(`/cases/${caseId}/agents/${agentId}/retrigger`)
}
