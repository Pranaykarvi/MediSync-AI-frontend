import apiClient from './client'
import type { OrganizationMember, OrgRole } from '@/types/user'

export async function listOrgMembers(): Promise<OrganizationMember[]> {
  const { data } = await apiClient.get<OrganizationMember[]>('/org/members')
  return data
}

export async function inviteOrgMember(params: {
  email: string
  role: Exclude<OrgRole, 'hospital_admin'>
  name?: string
}): Promise<{ clerkUserId: string; memberId: string }> {
  const { data } = await apiClient.post<{ clerkUserId: string; memberId: string }>(
    '/org/members',
    params
  )
  return data
}

export async function updateOrgMember(
  memberId: string,
  updates: { role?: OrgRole; status?: 'active' | 'disabled'; specialization?: string }
): Promise<OrganizationMember> {
  const { data } = await apiClient.patch<OrganizationMember>(`/org/members/${memberId}`, updates)
  return data
}

export async function resendOrgMemberInvite(memberId: string): Promise<void> {
  await apiClient.post(`/org/members/${memberId}/resend-invite`)
}
