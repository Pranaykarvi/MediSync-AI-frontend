import apiClient from './client'
import type { User } from '@/types/user'

export async function getUsers(): Promise<User[]> {
  const { data } = await apiClient.get<User[]>('/users')
  return data
}

export async function getCurrentUser(): Promise<User> {
  const { data } = await apiClient.get<User>('/users/me')
  return data
}

export async function updateCurrentUser(updates: Partial<User>): Promise<User> {
  const { data } = await apiClient.put<User>('/users/me', updates)
  return data
}

export async function completePasswordReset(): Promise<User> {
  const { data } = await apiClient.post<User>('/users/me/complete-password-reset')
  return data
}

export async function inviteUser(email: string, role: string): Promise<void> {
  await apiClient.post('/users/invite', { email, role })
}

export async function updateUserRole(userId: string, role: string): Promise<User> {
  const { data } = await apiClient.patch<User>(`/users/${userId}/role`, { role })
  return data
}

export async function deactivateUser(userId: string): Promise<void> {
  await apiClient.patch(`/users/${userId}/deactivate`)
}
