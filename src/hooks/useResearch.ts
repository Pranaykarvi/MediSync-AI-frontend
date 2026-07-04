import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { getResearchExports, createResearchExport } from '@/lib/api/research'

export function useResearchExports() {
  return useQuery({
    queryKey: ['research', 'exports'],
    queryFn: getResearchExports,
  })
}

export function useCreateResearchExport() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: createResearchExport,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['research', 'exports'] }),
  })
}
