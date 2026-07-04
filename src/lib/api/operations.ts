import apiClient from './client'
import type { BedData, OTSchedule, DrugInventory } from '@/lib/mock/operations'
import {
  mockBedOccupancy,
  mockOTSchedule,
  mockPharmacyInventory,
} from '@/lib/mock'

// Re-export types for external consumers
export type { BedData, OTSchedule, DrugInventory }

export async function getBedOccupancy(): Promise<BedData[]> {
  try {
    const { data } = await apiClient.get<BedData[]>('/operations/beds')
    return data
  } catch {
    return mockBedOccupancy
  }
}

export async function getOTSchedule(): Promise<OTSchedule[]> {
  try {
    const { data } = await apiClient.get<OTSchedule[]>('/operations/ot-schedule')
    return data
  } catch {
    return mockOTSchedule
  }
}

export async function getPharmacyInventory(): Promise<DrugInventory[]> {
  try {
    const { data } = await apiClient.get<DrugInventory[]>('/operations/pharmacy/inventory')
    return data
  } catch {
    return mockPharmacyInventory
  }
}
