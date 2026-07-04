import { create } from 'zustand'
import type { Case, AgentOutput } from '@/types/case'

interface CaseStore {
  activeCase: Case | null
  pipelineStatus: 'idle' | 'running' | 'complete' | 'error'
  agentOutputs: AgentOutput[]
  setActiveCase: (c: Case | null) => void
  updatePipelineStatus: (status: 'idle' | 'running' | 'complete' | 'error') => void
  updateAgentOutput: (output: AgentOutput) => void
  clearCase: () => void
}

export const useCaseStore = create<CaseStore>((set) => ({
  activeCase: null,
  pipelineStatus: 'idle',
  agentOutputs: [],

  setActiveCase: (c) => set({ activeCase: c, agentOutputs: c?.agentOutputs ?? [] }),

  updatePipelineStatus: (status) =>
    set((state) => ({
      pipelineStatus: status,
      activeCase: state.activeCase
        ? { ...state.activeCase, pipelineStatus: status }
        : null,
    })),

  updateAgentOutput: (output) =>
    set((state) => ({
      agentOutputs: state.agentOutputs.some((o) => o.agentId === output.agentId)
        ? state.agentOutputs.map((o) => (o.agentId === output.agentId ? output : o))
        : [...state.agentOutputs, output],
    })),

  clearCase: () => set({ activeCase: null, pipelineStatus: 'idle', agentOutputs: [] }),
}))
