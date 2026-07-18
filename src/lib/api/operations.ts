import apiClient from './client'

export interface BedData {
  id: string
  wardName: string
  bedNumber: string
  patientName?: string
  patientId?: string
  caseId?: string
  admittedAt?: string
  riskScore?: number
  isOccupied: boolean
}

export interface UpdateBedInput {
  isOccupied?: boolean
  patientName?: string
  patientId?: string
  caseId?: string
}

export interface CreateOTBookingInput {
  patientName: string
  procedure: string
  surgeon: string
  scheduledAt: string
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
  id: string
  drugName: string
  stock: number
  minStock: number
  isLowStock: boolean
}

export async function getBedOccupancy(): Promise<BedData[]> {
  const { data } = await apiClient.get<BedData[]>('/operations/beds')
  return data
}

export async function getOTSchedule(): Promise<OTSchedule[]> {
  const { data } = await apiClient.get<OTSchedule[]>('/operations/ot-schedule')
  return data
}

export async function getPharmacyInventory(): Promise<DrugInventory[]> {
  const { data } = await apiClient.get<DrugInventory[]>('/operations/pharmacy/inventory')
  return data
}

export async function updateBed(id: string, updates: UpdateBedInput): Promise<BedData> {
  const { data } = await apiClient.patch<BedData>(`/operations/beds/${id}`, updates)
  return data
}

export async function createOTBooking(input: CreateOTBookingInput): Promise<OTSchedule> {
  const { data } = await apiClient.post<OTSchedule>('/operations/ot-schedule', input)
  return data
}

export async function updateOTBooking(
  id: string,
  updates: { status: OTSchedule['status'] }
): Promise<OTSchedule> {
  const { data } = await apiClient.patch<OTSchedule>(`/operations/ot-schedule/${id}`, updates)
  return data
}

export async function updatePharmacyStock(id: string, stock: number): Promise<DrugInventory> {
  const { data } = await apiClient.patch<DrugInventory>(`/operations/pharmacy/${id}`, { stock })
  return data
}
