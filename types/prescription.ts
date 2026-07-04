export interface PrescribedDrug {
  name: string
  genericName: string
  dosage: string
  frequency: string
  duration: string
  route: string
  isNlem: boolean
  estimatedCost: number
}

export interface Prescription {
  id: string
  caseId: string
  patientId: string
  doctorId: string
  doctorName: string
  diagnosisIcdCode: string
  diagnosisName: string
  drugs: PrescribedDrug[]
  issuedAt: string
  status: 'active' | 'completed' | 'cancelled'
  qrCode: string
  printUrl: string
}
