import apiClient from './client'
import type { Case, CaseListItem, AgentOutput, DiagnosisCandidate } from '@/types/case'
import { mockCaseList, mockCase } from '@/lib/mock'

// ── Local Types ──────────────────────────────────────────────────────────────

export interface CaseFilters {
  status?: Case['status']
  triageLevel?: Case['triageLevel']
  department?: string
  dateFrom?: string
  dateTo?: string
  doctorId?: string
  search?: string
}

export interface CreateCaseInput {
  patientId: string
  chiefComplaint: string
  clinicalNotes: string
  language: string
  triageLevel: Case['triageLevel']
  department: string
  assignedDoctorId: string
  assignedDoctorName: string
}

export interface DiagnosisDecision {
  decision: 'accepted' | 'rejected' | 'modified'
  note?: string
}

// ── API Methods ──────────────────────────────────────────────────────────────

export async function getCases(filters?: CaseFilters): Promise<CaseListItem[]> {
  try {
    const { data } = await apiClient.get<CaseListItem[]>('/cases', { params: filters })
    return data
  } catch {
    let results = [...mockCaseList]

    if (filters?.status) {
      results = results.filter((c) => c.status === filters.status)
    }
    if (filters?.triageLevel) {
      results = results.filter((c) => c.triageLevel === filters.triageLevel)
    }
    if (filters?.department) {
      results = results.filter((c) =>
        c.department.toLowerCase().includes(filters.department!.toLowerCase())
      )
    }
    if (filters?.doctorId) {
      results = results.filter((c) => c.assignedDoctorName.includes(filters.doctorId!))
    }
    if (filters?.search) {
      const q = filters.search.toLowerCase()
      results = results.filter(
        (c) =>
          c.patientName.toLowerCase().includes(q) ||
          c.chiefComplaint.toLowerCase().includes(q) ||
          c.id.toLowerCase().includes(q) ||
          c.topDiagnosis?.toLowerCase().includes(q)
      )
    }
    if (filters?.dateFrom) {
      results = results.filter((c) => c.createdAt >= filters.dateFrom!)
    }
    if (filters?.dateTo) {
      results = results.filter((c) => c.createdAt <= filters.dateTo!)
    }

    return results
  }
}

export async function getCase(id: string): Promise<Case> {
  try {
    const { data } = await apiClient.get<Case>(`/cases/${id}`)
    return data
  } catch {
    // Return the mock case with the requested id substituted
    return { ...mockCase, id }
  }
}

export async function createCase(data: CreateCaseInput): Promise<Case> {
  try {
    const { data: created } = await apiClient.post<Case>('/cases', data)
    return created
  } catch {
    const newCase: Case = {
      ...mockCase,
      id: `CASE-${Date.now()}`,
      patientId: data.patientId,
      chiefComplaint: data.chiefComplaint,
      clinicalNotes: data.clinicalNotes,
      language: data.language,
      triageLevel: data.triageLevel,
      department: data.department,
      assignedDoctorId: data.assignedDoctorId,
      assignedDoctorName: data.assignedDoctorName,
      status: 'active',
      pipelineStatus: 'idle',
      differential: [],
      agentOutputs: [],
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    }
    return newCase
  }
}

export async function updateCase(id: string, updates: Partial<Case>): Promise<Case> {
  try {
    const { data } = await apiClient.put<Case>(`/cases/${id}`, updates)
    return data
  } catch {
    return { ...mockCase, id, ...updates, updatedAt: new Date().toISOString() }
  }
}

export async function triggerPipeline(caseId: string): Promise<{ jobId: string }> {
  try {
    const { data } = await apiClient.post<{ jobId: string }>(
      `/cases/${caseId}/pipeline/trigger`
    )
    return data
  } catch {
    return { jobId: `JOB-${Date.now()}` }
  }
}

export async function getPipelineStatus(
  caseId: string
): Promise<{ status: string; agents: AgentOutput[] }> {
  try {
    const { data } = await apiClient.get<{ status: string; agents: AgentOutput[] }>(
      `/cases/${caseId}/pipeline/status`
    )
    return data
  } catch {
    return { status: mockCase.pipelineStatus, agents: mockCase.agentOutputs }
  }
}

export async function updateDiagnosisDecision(
  caseId: string,
  diagId: string,
  decision: DiagnosisDecision
): Promise<DiagnosisCandidate> {
  try {
    const { data } = await apiClient.post<DiagnosisCandidate>(
      `/cases/${caseId}/differential/${diagId}/decide`,
      decision
    )
    return data
  } catch {
    const diag = mockCase.differential.find((d) => d.id === diagId)
    if (diag) {
      return {
        ...diag,
        doctorDecision: decision.decision,
        doctorNote: decision.note,
      }
    }
    return {
      id: diagId,
      rank: 1,
      diagnosisName: 'Unknown',
      icdCode: 'Z99.9',
      confidence: 0,
      supportingEvidence: [],
      contradictingFactors: [],
      drugWarnings: [],
      recommendedTests: [],
      doctorDecision: decision.decision,
      doctorNote: decision.note,
    }
  }
}
