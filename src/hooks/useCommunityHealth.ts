import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import {
  getCommunityDashboard,
  scheduleHomeVisit,
  completeHomeVisit,
  createReferral,
  captureCommunityVitals,
  type CompleteVisitPayload,
} from '@/lib/api/communityHealth'

export function useCommunityDashboard() {
  return useQuery({
    queryKey: ['community-health'],
    queryFn: getCommunityDashboard,
  })
}

export function useScheduleHomeVisit() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: scheduleHomeVisit,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['community-health'] }),
  })
}

export function useCompleteHomeVisit() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: ({ visitId, payload }: { visitId: string; payload: CompleteVisitPayload }) =>
      completeHomeVisit(visitId, payload),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['community-health'] }),
  })
}

export function useCreateReferral() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: createReferral,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['community-health'] }),
  })
}

export function useCaptureCommunityVitals() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: captureCommunityVitals,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['community-health'] }),
  })
}
