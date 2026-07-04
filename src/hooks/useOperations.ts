'use client'

import { useQuery } from '@tanstack/react-query'
import {
  getBedOccupancy,
  getOTSchedule,
  getPharmacyInventory,
} from '@/lib/api/operations'

export function useBedOccupancy() {
  return useQuery({ queryKey: ['operations', 'beds'], queryFn: getBedOccupancy })
}

export function useOTSchedule() {
  return useQuery({ queryKey: ['operations', 'ot'], queryFn: getOTSchedule })
}

export function usePharmacyInventory() {
  return useQuery({ queryKey: ['operations', 'pharmacy'], queryFn: getPharmacyInventory })
}
