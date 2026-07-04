export interface PatientLocation {
  district: string
  state: string
  pincode: string
  tier: 'rural' | 'urban' | 'semi-urban'
}

export interface Patient {
  id: string
  abhaId: string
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
  lastVisit?: string
}

export interface Vitals {
  id: string
  patientId: string
  caseId: string
  recordedAt: string
  bp_systolic: number
  bp_diastolic: number
  heartRate: number
  respiratoryRate: number
  temperature: number
  spo2: number
  weight: number
  height: number
  bmi: number
  recordedBy: string
}

export interface LabResult {
  id: string
  caseId: string
  patientId: string
  testName: string
  value: number | string
  unit: string
  referenceRange: string
  status: 'normal' | 'low' | 'high' | 'critical'
  recordedAt: string
}

export interface LabPanel {
  name: string
  tests: LabResult[]
}
