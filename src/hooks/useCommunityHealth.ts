import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import {
  getCommunityDashboard,
  scheduleHomeVisit,
  createReferral,
  captureCommunityVitals,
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

export function useCreateReferral() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: createReferral,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['community-health'] }),
  })
}

export function useCaptureCommunityVitals() {
  return useMutation({ mutationFn: captureCommunityVitals })
}
