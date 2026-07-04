import type { AgentId } from './case'

export type AlertType =
  | 'deterioration_risk'
  | 'drug_interaction'
  | 'critical_lab'
  | 'missed_diagnosis'
  | 'sepsis_risk'
  | 'cardiac_risk'
  | 'readmission_risk'
  | 'icu_escalation'
  | 'allergy_conflict'
  | 'guideline_deviation'

export interface Alert {
  id: string
  caseId: string
  patientId: string
  patientName: string
  type: AlertType
  severity: 'critical' | 'warning' | 'info'
  message: string
  triggeredBy: AgentId | 'system' | 'ml_model'
  triggeredAt: string
  status: 'active' | 'reviewed' | 'escalated' | 'dismissed'
  reviewedBy?: string
  reviewedAt?: string
}
