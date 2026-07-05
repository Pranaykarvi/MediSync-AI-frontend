export interface BedData {
  wardName: string
  bedNumber: string
  patientName?: string
  admittedAt?: string
  riskScore?: number
  isOccupied: boolean
}

export interface OTSchedule {
  id: string
  patientName: string
  procedure: string
  scheduledAt: string
  surgeon: string
  status: 'scheduled' | 'in_progress' | 'completed' | 'cancelled'
}

export interface DrugInventory {
  drugName: string
  stock: number
  minStock: number
  isLowStock: boolean
}

// All dates relative to now (July 2026)
const hoursAgo = (n: number) => new Date(Date.now() - n * 60 * 60 * 1000).toISOString()
const hoursFromNow = (n: number) => new Date(Date.now() + n * 60 * 60 * 1000).toISOString()
const daysAgo = (n: number) => new Date(Date.now() - n * 24 * 60 * 60 * 1000).toISOString()

export const mockBedOccupancy: BedData[] = [
  { wardName: 'CCU', bedNumber: 'CCU-01', patientName: 'Rajesh Kumar', admittedAt: hoursAgo(3), riskScore: 0.87, isOccupied: true },
  { wardName: 'CCU', bedNumber: 'CCU-02', patientName: 'Mohammed Akhtar', admittedAt: hoursAgo(6), riskScore: 0.71, isOccupied: true },
  { wardName: 'CCU', bedNumber: 'CCU-03', isOccupied: false },
  { wardName: 'CCU', bedNumber: 'CCU-04', patientName: 'Ananya Krishnan', admittedAt: daysAgo(1), riskScore: 0.45, isOccupied: true },
  { wardName: 'General Ward A', bedNumber: 'GWA-01', patientName: 'Sunita Devi', admittedAt: hoursAgo(5), riskScore: 0.58, isOccupied: true },
  { wardName: 'General Ward A', bedNumber: 'GWA-02', isOccupied: false },
  { wardName: 'General Ward A', bedNumber: 'GWA-03', patientName: 'Lakshmi Rao', admittedAt: daysAgo(1), riskScore: 0.22, isOccupied: true },
  { wardName: 'General Ward A', bedNumber: 'GWA-04', isOccupied: false },
  { wardName: 'General Ward A', bedNumber: 'GWA-05', patientName: 'Pradeep Joshi', admittedAt: daysAgo(2), riskScore: 0.34, isOccupied: true },
  { wardName: 'General Ward B', bedNumber: 'GWB-01', isOccupied: false },
  { wardName: 'General Ward B', bedNumber: 'GWB-02', patientName: 'Fatima Begum', admittedAt: hoursAgo(10), riskScore: 0.41, isOccupied: true },
  { wardName: 'General Ward B', bedNumber: 'GWB-03', isOccupied: false },
  { wardName: 'ICU', bedNumber: 'ICU-01', patientName: 'Balram Yadav', admittedAt: daysAgo(2), riskScore: 0.93, isOccupied: true },
  { wardName: 'ICU', bedNumber: 'ICU-02', isOccupied: false },
  { wardName: 'ICU', bedNumber: 'ICU-03', patientName: 'Geeta Singh', admittedAt: hoursAgo(7), riskScore: 0.89, isOccupied: true },
  { wardName: 'Paediatric Ward', bedNumber: 'PW-01', isOccupied: false },
  { wardName: 'Paediatric Ward', bedNumber: 'PW-02', patientName: 'Aryan Sharma (5y)', admittedAt: daysAgo(1), riskScore: 0.28, isOccupied: true },
  { wardName: 'Paediatric Ward', bedNumber: 'PW-03', isOccupied: false },
]

export const mockOTSchedule: OTSchedule[] = [
  {
    id: 'OT-001',
    patientName: 'Rajesh Kumar',
    procedure: 'Percutaneous Coronary Intervention (PCI)',
    scheduledAt: hoursFromNow(1.5),
    surgeon: 'Dr. Ramesh Gupta',
    status: 'scheduled',
  },
  {
    id: 'OT-002',
    patientName: 'Kamlesh Patel',
    procedure: 'Laparoscopic Cholecystectomy',
    scheduledAt: hoursAgo(4),
    surgeon: 'Dr. Sunil Rao',
    status: 'completed',
  },
  {
    id: 'OT-003',
    patientName: 'Geeta Singh',
    procedure: 'Emergency Appendectomy',
    scheduledAt: hoursAgo(1),
    surgeon: 'Dr. Sunil Rao',
    status: 'in_progress',
  },
  {
    id: 'OT-004',
    patientName: 'Balram Yadav',
    procedure: 'Craniotomy for Subdural Hematoma',
    scheduledAt: hoursFromNow(4),
    surgeon: 'Dr. Vivek Iyer',
    status: 'scheduled',
  },
  {
    id: 'OT-005',
    patientName: 'Usha Reddy',
    procedure: 'Total Knee Replacement',
    scheduledAt: hoursAgo(2),
    surgeon: 'Dr. Mohan Das',
    status: 'cancelled',
  },
]

export const mockPharmacyInventory: DrugInventory[] = [
  { drugName: 'Aspirin 75mg', stock: 2400, minStock: 500, isLowStock: false },
  { drugName: 'Metformin 500mg', stock: 1800, minStock: 600, isLowStock: false },
  { drugName: 'Amlodipine 5mg', stock: 320, minStock: 400, isLowStock: true },
  { drugName: 'Atorvastatin 40mg', stock: 1200, minStock: 400, isLowStock: false },
  { drugName: 'Clopidogrel 75mg', stock: 185, minStock: 300, isLowStock: true },
  { drugName: 'Paracetamol 500mg', stock: 5600, minStock: 1000, isLowStock: false },
  { drugName: 'Amoxicillin 500mg', stock: 890, minStock: 500, isLowStock: false },
  { drugName: 'Heparin 5000 IU/mL (vial)', stock: 48, minStock: 100, isLowStock: true },
  { drugName: 'Pantoprazole 40mg', stock: 650, minStock: 300, isLowStock: false },
  { drugName: 'Furosemide 40mg', stock: 780, minStock: 400, isLowStock: false },
  { drugName: 'Insulin Glargine 100 IU/mL', stock: 62, minStock: 80, isLowStock: true },
  { drugName: 'Ondansetron 4mg', stock: 940, minStock: 300, isLowStock: false },
  { drugName: 'Morphine 10mg/mL (ampoule)', stock: 22, minStock: 50, isLowStock: true },
  { drugName: 'ORS Sachet', stock: 3200, minStock: 1000, isLowStock: false },
  { drugName: 'Dexamethasone 4mg/mL', stock: 180, minStock: 200, isLowStock: true },
]
