export type AgentId =
  | 'nlp'
  | 'hypothesis'
  | 'lab'
  | 'drug'
  | 'temporal'
  | 'evidence'
  | 'imaging'
  | 'epidemiological'

export interface EvidenceItem {
  source: string
  sourceType: 'lab' | 'literature' | 'guideline' | 'vitals' | 'history'
  qualityLevel: 'high' | 'medium' | 'low'
  excerpt: string
  url?: string
}

export interface DrugWarning {
  severity: 'critical' | 'moderate' | 'mild'
  drug1: string
  drug2: string
  description: string
}

export interface DiagnosisCandidate {
  id: string
  rank: number
  diagnosisName: string
  icdCode: string
  confidence: number
  supportingEvidence: EvidenceItem[]
  contradictingFactors: string[]
  drugWarnings: DrugWarning[]
  recommendedTests: string[]
  doctorDecision: 'pending' | 'accepted' | 'rejected' | 'modified'
  doctorNote?: string
}

export interface AgentOutput {
  agentId: AgentId
  agentName: string
  status: 'queued' | 'running' | 'complete' | 'error'
  confidence: number
  summary: string
  rawOutput: Record<string, unknown>
  sourcesUsed: string[]
  completedAt?: string
  durationMs?: number
}

export interface RiskScores {
  deterioration24h: number
  readmission30d: number
  icuEscalation: number
}

export interface Case {
  id: string
  patientId: string
  status: 'active' | 'closed' | 'pending_review' | 'critical'
  triageLevel: 'green' | 'yellow' | 'orange' | 'red'
  chiefComplaint: string
  clinicalNotes: string
  language: string
  createdAt: string
  updatedAt: string
  assignedDoctorId: string
  assignedDoctorName: string
  department: string
  pipelineStatus: 'idle' | 'running' | 'complete' | 'error'
  differential: DiagnosisCandidate[]
  riskScores: RiskScores
  agentOutputs: AgentOutput[]
}

export interface CaseListItem {
  id: string
  patientId: string
  patientName: string
  patientAge: number
  patientGender: 'male' | 'female' | 'other'
  status: Case['status']
  triageLevel: Case['triageLevel']
  chiefComplaint: string
  topDiagnosis?: string
  topDiagnosisConfidence?: number
  assignedDoctorName: string
  department: string
  createdAt: string
  updatedAt: string
}
