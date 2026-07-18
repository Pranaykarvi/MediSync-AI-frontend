export type PatientTier = 'rural' | 'semi-urban' | 'urban'

export interface PatientLocation {
  district: string
  state: string
  pincode: string
  tier: PatientTier
}

export type HealthEventType =
  | 'intake_call'
  | 'doctor_call'
  | 'case_opened'
  | 'case_closed'
  | 'diagnosis_accepted'
  | 'prescription_issued'
  | 'lab_result_added'
  | 'vitals_recorded'
  | 'document_uploaded'
  | 'vault_indexed'
  | 'alert_triggered'
  | 'specialist_referral'
  | 'follow_up_completed'
  | 'clinical_note_added'

export interface HealthRecordEvent {
  id: string
  patientId: string
  organizationId: string
  eventType: HealthEventType
  caseId: string | null
  voiceSessionId: string | null
  summary: string
  clinicalData: Record<string, unknown>
  recordedBy: string
  recordedAt: string
  isPineconeIndexed: boolean
}

export interface DiagnosisHistoryEntry {
  name: string
  icdCode: string
  date: string
}

export interface PrescriptionHistoryEntry {
  drugs: string[]
  date: string
}

export interface HealthSummary {
  totalInteractions: number
  lastInteraction: string | null
  diagnosisHistory: DiagnosisHistoryEntry[]
  prescriptionHistory: PrescriptionHistoryEntry[]
  recentSymptoms: string[]
  recentVitals: Record<string, unknown> | null
  alertCount: number
}

export interface Patient {
  id: string
  abhaId?: string
  name: string
  age: number
  gender: 'male' | 'female' | 'other'
  dateOfBirth: string
  contact: string
  language: string
  location: PatientLocation
  chronicConditions: string[]
  allergies: string[]
  bloodGroup: string
  totalCases: number
  lastVisit: string
  registeredAt: string
}
