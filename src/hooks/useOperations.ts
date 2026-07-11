'use client'

import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { toast } from 'sonner'
import {
  getBedOccupancy,
  getOTSchedule,
  getPharmacyInventory,
  updateBed,
  createOTBooking,
  updateOTBooking,
  updatePharmacyStock,
  type UpdateBedInput,
  type CreateOTBookingInput,
  type OTSchedule,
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

export function useUpdateBed() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: ({ id, updates }: { id: string; updates: UpdateBedInput }) =>
      updateBed(id, updates),
    onSuccess: (bed) => {
      queryClient.invalidateQueries({ queryKey: ['operations', 'beds'] })
      toast.success(`Bed ${bed.bedNumber} marked ${bed.isOccupied ? 'occupied' : 'available'}`)
    },
    onError: () => toast.error('Failed to update bed'),
  })
}

export function useCreateOTBooking() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (input: CreateOTBookingInput) => createOTBooking(input),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['operations', 'ot'] })
      toast.success('OT booking created')
    },
    onError: () => toast.error('Failed to create OT booking'),
  })
}

export function useUpdateOTBooking() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: ({ id, status }: { id: string; status: OTSchedule['status'] }) =>
      updateOTBooking(id, { status }),
    onSuccess: (booking) => {
      queryClient.invalidateQueries({ queryKey: ['operations', 'ot'] })
      toast.success(`Booking ${booking.status.replace('_', ' ')}`)
    },
    onError: () => toast.error('Failed to update OT booking'),
  })
}

export function useUpdatePharmacyStock() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: ({ id, stock }: { id: string; stock: number }) =>
      updatePharmacyStock(id, stock),
    onSuccess: (item) => {
      queryClient.invalidateQueries({ queryKey: ['operations', 'pharmacy'] })
      toast.success(`${item.drugName} restocked to ${item.stock.toLocaleString()} units`)
    },
    onError: () => toast.error('Failed to update stock'),
  })
}
