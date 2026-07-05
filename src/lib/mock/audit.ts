export interface AuditEntry {
  id: string
  timestamp: string
  actor: string
  actorRole: string
  actionType: string
  entityType: string
  entityId: string
  description: string
  ipAddress: string
}

// All timestamps relative to now (July 2026) so relative-time display stays accurate
const minsAgo = (n: number) => new Date(Date.now() - n * 60 * 1000).toISOString()
const hoursAgo = (n: number) => new Date(Date.now() - n * 60 * 60 * 1000).toISOString()
const daysAgo = (n: number) => new Date(Date.now() - n * 24 * 60 * 60 * 1000).toISOString()

export const mockAuditLog: AuditEntry[] = [
  {
    id: 'AUDIT-001',
    timestamp: minsAgo(8),
    actor: 'Dr. Priya Sharma',
    actorRole: 'doctor',
    actionType: 'DIAGNOSIS_ACCEPTED',
    entityType: 'DiagnosisCandidate',
    entityId: 'DIAG-001',
    description: 'Accepted STEMI diagnosis for case CASE-2026-001. Note: Activating cath lab immediately.',
    ipAddress: '192.168.1.101',
  },
  {
    id: 'AUDIT-002',
    timestamp: minsAgo(9),
    actor: 'Dr. Priya Sharma',
    actorRole: 'doctor',
    actionType: 'DIAGNOSIS_REJECTED',
    entityType: 'DiagnosisCandidate',
    entityId: 'DIAG-002',
    description: 'Rejected NSTEMI diagnosis for case CASE-2026-001. Note: ECG confirms STEMI pattern.',
    ipAddress: '192.168.1.101',
  },
  {
    id: 'AUDIT-003',
    timestamp: minsAgo(13),
    actor: 'system',
    actorRole: 'system',
    actionType: 'PIPELINE_COMPLETED',
    entityType: 'Case',
    entityId: 'CASE-2026-001',
    description: 'AI diagnostic pipeline completed for case CASE-2026-001. 8 agents finished in 600ms.',
    ipAddress: '10.0.0.1',
  },
  {
    id: 'AUDIT-004',
    timestamp: minsAgo(21),
    actor: 'system',
    actorRole: 'system',
    actionType: 'PIPELINE_TRIGGERED',
    entityType: 'Case',
    entityId: 'CASE-2026-001',
    description: 'AI diagnostic pipeline triggered for case CASE-2026-001.',
    ipAddress: '10.0.0.1',
  },
  {
    id: 'AUDIT-005',
    timestamp: minsAgo(23),
    actor: 'Dr. Priya Sharma',
    actorRole: 'doctor',
    actionType: 'CASE_CREATED',
    entityType: 'Case',
    entityId: 'CASE-2026-001',
    description: 'New case created for patient PAT-001 (Rajesh Kumar). Chief complaint: Severe chest pain.',
    ipAddress: '192.168.1.101',
  },
  {
    id: 'AUDIT-006',
    timestamp: minsAgo(38),
    actor: 'Rekha Verma',
    actorRole: 'nurse',
    actionType: 'VITALS_RECORDED',
    entityType: 'Vitals',
    entityId: 'VIT-001',
    description: 'Vitals recorded for patient PAT-001. BP: 158/96, HR: 102, SpO2: 94%.',
    ipAddress: '192.168.1.105',
  },
  {
    id: 'AUDIT-007',
    timestamp: hoursAgo(1),
    actor: 'Dr. Arjun Mehta',
    actorRole: 'doctor',
    actionType: 'ALERT_REVIEWED',
    entityType: 'Alert',
    entityId: 'ALERT-003',
    description: 'Critical lab alert reviewed: Platelet count 68,000 for patient PAT-002.',
    ipAddress: '192.168.1.102',
  },
  {
    id: 'AUDIT-008',
    timestamp: hoursAgo(2),
    actor: 'Dr. Priya Sharma',
    actorRole: 'doctor',
    actionType: 'ALERT_REVIEWED',
    entityType: 'Alert',
    entityId: 'ALERT-004',
    description: 'Drug interaction alert reviewed for patient PAT-003. Furosemide-Metformin interaction noted.',
    ipAddress: '192.168.1.101',
  },
  {
    id: 'AUDIT-009',
    timestamp: hoursAgo(3),
    actor: 'Dr. Arjun Mehta',
    actorRole: 'doctor',
    actionType: 'ALERT_DISMISSED',
    entityType: 'Alert',
    entityId: 'ALERT-006',
    description: 'Guideline deviation alert dismissed for patient PAT-004. CURB-65 score confirms outpatient treatment.',
    ipAddress: '192.168.1.102',
  },
  {
    id: 'AUDIT-010',
    timestamp: hoursAgo(4),
    actor: 'Dr. Priya Sharma',
    actorRole: 'doctor',
    actionType: 'PRESCRIPTION_ISSUED',
    entityType: 'Prescription',
    entityId: 'RX-2026-001',
    description: 'Prescription issued for patient PAT-001. 4 drugs prescribed for STEMI management.',
    ipAddress: '192.168.1.101',
  },
  {
    id: 'AUDIT-011',
    timestamp: daysAgo(1),
    actor: 'Suresh Rajan',
    actorRole: 'admin',
    actionType: 'USER_INVITED',
    entityType: 'User',
    entityId: 'NURSE-002',
    description: 'New user invited: Anand Kumar (nurse). Email: anand.kumar@medisync.space.',
    ipAddress: '192.168.1.100',
  },
  {
    id: 'AUDIT-012',
    timestamp: daysAgo(1),
    actor: 'Meena Devi',
    actorRole: 'asha_worker',
    actionType: 'PATIENT_REGISTERED',
    entityType: 'Patient',
    entityId: 'PAT-006',
    description: 'New patient registered: Ananya Krishnan. ABHA ID: ABHA-67-8901-2345.',
    ipAddress: '10.1.2.34',
  },
]
