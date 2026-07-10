import apiClient from './client'
import type { DemoRequestPayload } from '@/types/user'

export async function submitDemoRequest(payload: DemoRequestPayload): Promise<{ id: string }> {
  const { data } = await apiClient.post<{ id: string }>('/public/demo-requests', payload)
  return data
}
