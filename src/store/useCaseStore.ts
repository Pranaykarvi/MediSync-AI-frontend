import { create } from 'zustand'
import type { Case } from '@/types/case'

interface CaseState {
  activeCaseId: string | null
  setActiveCaseId: (id: string | null) => void
  cases: Case[]
  setCases: (cases: Case[]) => void
  updateCase: (id: string, updates: Partial<Case>) => void
  activePipelines: Set<string>
  addActivePipeline: (id: string) => void
  removeActivePipeline: (id: string) => void
}

export const useCaseStore = create<CaseState>((set) => ({
  activeCaseId: null,
  setActiveCaseId: (id) => set({ activeCaseId: id }),
  cases: [],
  setCases: (cases) => set({ cases }),
  updateCase: (id, updates) =>
    set((s) => ({
      cases: s.cases.map((c) => (c.id === id ? { ...c, ...updates } : c)),
    })),
  activePipelines: new Set<string>(),
  addActivePipeline: (id) =>
    set((s) => {
      const next = new Set(s.activePipelines)
      next.add(id)
      return { activePipelines: next }
    }),
  removeActivePipeline: (id) =>
    set((s) => {
      const next = new Set(s.activePipelines)
      next.delete(id)
      return { activePipelines: next }
    }),
}))
