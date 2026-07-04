export type TelemedicineStatus = 'scheduled' | 'active' | 'completed' | 'cancelled'

export interface TelemedicineSession {
  id: string
  caseId: string
  patientId: string
  patientName: string
  doctorId: string
  doctorName: string
  specialistId?: string
  specialistName?: string
  scheduledAt: string
  status: TelemedicineStatus
  duration?: number
  notes?: string
  recordingUrl?: string
}
