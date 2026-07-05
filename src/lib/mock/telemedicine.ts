import type { TelemedicineSession } from '@/types/telemedicine'

// Dates relative to now (July 2026) so relative timestamps always read correctly
const future = (hoursFromNow: number) =>
  new Date(Date.now() + hoursFromNow * 60 * 60 * 1000).toISOString()

const past = (hoursAgo: number) =>
  new Date(Date.now() - hoursAgo * 60 * 60 * 1000).toISOString()

export const mockTelemedicineSessions: TelemedicineSession[] = [
  {
    id: 'TELE-001',
    caseId: 'CASE-2026-001',
    patientId: 'PAT-001',
    patientName: 'Rajesh Kumar',
    doctorId: 'DOC-001',
    doctorName: 'Dr. Priya Sharma',
    specialistId: 'SPEC-001',
    specialistName: 'Dr. Ramesh Gupta (Interventional Cardiologist)',
    scheduledAt: future(2),
    status: 'scheduled',
    notes: 'Urgent cardiology consult for STEMI case. Patient currently stable post-thrombolysis.',
  },
  {
    id: 'TELE-002',
    caseId: 'CASE-2026-003',
    patientId: 'PAT-003',
    patientName: 'Mohammed Akhtar',
    doctorId: 'DOC-001',
    doctorName: 'Dr. Priya Sharma',
    scheduledAt: past(3),
    status: 'completed',
    duration: 22,
    notes: 'Discussed CHF management plan. Adjusted diuretic dose. Follow-up in 1 week.',
    recordingUrl: '/recordings/TELE-002.mp4',
  },
  {
    id: 'TELE-003',
    caseId: 'CASE-2026-004',
    patientId: 'PAT-004',
    patientName: 'Lakshmi Rao',
    doctorId: 'DOC-002',
    doctorName: 'Dr. Arjun Mehta',
    scheduledAt: future(5),
    status: 'scheduled',
    notes: 'Follow-up for pneumonia treatment response.',
  },
  {
    id: 'TELE-004',
    caseId: 'CASE-2026-002',
    patientId: 'PAT-002',
    patientName: 'Sunita Devi',
    doctorId: 'DOC-002',
    doctorName: 'Dr. Arjun Mehta',
    scheduledAt: past(6),
    status: 'cancelled',
    notes: 'Patient was admitted before session could take place.',
  },
  {
    id: 'TELE-005',
    caseId: 'CASE-2026-001',
    patientId: 'PAT-001',
    patientName: 'Rajesh Kumar',
    doctorId: 'DOC-001',
    doctorName: 'Dr. Priya Sharma',
    scheduledAt: past(0.1),
    status: 'active',
    notes: 'Emergency teleconsultation with tertiary cardiac center.',
  },
]
