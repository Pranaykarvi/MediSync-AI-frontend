export type { AgentId, AgentStatus, AgentMeta, AgentOutput } from './agent'
export { AGENT_META, AGENT_IDS } from './agent'

export type {
  Case,
  CaseListItem,
  CaseStatus,
  TriageLevel,
  PipelineStatus,
  EvidenceItem,
  DrugWarning,
  DiagnosisCandidate,
  RiskScores,
  Vitals,
  LabResult,
  ClinicalNote,
  CaseConflict,
  UploadedDocument,
  DoctorDecision,
} from './case'

export type { Patient, PatientLocation, PatientTier } from './patient'

export type { Alert, AlertType, AlertSeverity, AlertStatus } from './alert'

export type { Prescription, PrescribedDrug } from './prescription'

export type {
  AccuracyDataPoint,
  CalibrationDataPoint,
  AgentDisagreementDataPoint,
  CaseVolumeDataPoint,
  ConditionPrevalenceDataPoint,
  AnalyticsSummary,
} from './analytics'

// Legacy aliases for gradual migration
export type { AccuracyDataPoint as DiagnosticAccuracyPoint } from './analytics'
export type { AgentDisagreementDataPoint as AgentDisagreementData } from './analytics'
export type { CalibrationDataPoint as CalibrationPoint } from './analytics'
export type { CaseVolumeDataPoint as CaseVolumePoint } from './analytics'
export type { ConditionPrevalenceDataPoint as TopCondition } from './analytics'
