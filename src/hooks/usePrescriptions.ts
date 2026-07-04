'use client'

import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import {
  getPrescriptions,
  getPrescription,
  createPrescription,
  type CreatePrescriptionInput,
} from '@/lib/api/prescriptions'

export function usePrescriptions(filters?: { patientId?: string; status?: string }) {
  return useQuery({
    queryKey: ['prescriptions', filters?.patientId ?? '', filters?.status ?? ''],
    queryFn: () => getPrescriptions(filters),
  })
}

export function usePrescription(id: string) {
  return useQuery({
    queryKey: ['prescriptions', id],
    queryFn: () => getPrescription(id),
    enabled: Boolean(id),
  })
}

export function useCreatePrescription() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (data: CreatePrescriptionInput) => createPrescription(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['prescriptions'] })
    },
  })
}
