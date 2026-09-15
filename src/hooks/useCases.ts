'use client'

import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { toast } from 'sonner'
import {
  getCases,
  getCase,
  updateDiagnosisDecision,
  assignCaseDoctor,
  type DiagnosisDecisionPayload,
} from '@/lib/api/cases'

export function useCases() {
  return useQuery({
    queryKey: ['cases'],
    queryFn: getCases,
  })
}

export function useCase(id: string) {
  return useQuery({
    queryKey: ['cases', id],
    queryFn: () => getCase(id),
    enabled: Boolean(id),
    // While the diagnostic pipeline is running, poll so the agent statuses and
    // differential update live and the Re-analyze button re-enables on
    // completion. Without this the case never refreshes after a trigger, so the
    // button appears stuck on "Re-analyzing…" and the differential never shows.
    refetchInterval: (query) =>
      query.state.data?.pipelineStatus === 'running' ? 3000 : false,
  })
}

export function useDiagnosisDecision(caseId: string) {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: ({ dxId, payload }: { dxId: string; payload: DiagnosisDecisionPayload }) =>
      updateDiagnosisDecision(caseId, dxId, payload),
    onSuccess: (_data, { payload }) => {
      queryClient.invalidateQueries({ queryKey: ['cases', caseId] })
      queryClient.invalidateQueries({ queryKey: ['cases'] })
      const verb =
        payload.decision === 'accepted'
          ? 'accepted'
          : payload.decision === 'rejected'
            ? 'rejected'
            : 'marked for modification'
      toast.success(`Diagnosis ${verb}`)
    },
    onError: () => {
      toast.error('Could not save diagnosis decision')
    },
  })
}

export function useAssignDoctor(caseId: string) {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (assignedDoctorId: string) => assignCaseDoctor(caseId, assignedDoctorId),
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ['cases', caseId] })
      queryClient.invalidateQueries({ queryKey: ['cases'] })
      toast.success(`Assigned to ${data.assignedDoctorName}`)
    },
    onError: () => {
      toast.error('Could not assign doctor')
    },
  })
}
