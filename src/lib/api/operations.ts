import apiClient from './client'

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
