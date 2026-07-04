import apiClient from './client'
import type { User } from '@/types/user'
import { mockUsers } from '@/lib/mock'

export async function getUsers(): Promise<User[]> {
  try {
    const { data } = await apiClient.get<User[]>('/users')
    return data
  } catch {
    return mockUsers
  }
}

export async function inviteUser(email: string, role: string): Promise<void> {
  try {
    await apiClient.post('/users/invite', { email, role })
  } catch {
    // Mock: silently succeed — the invite is assumed sent
  }
}

export async function updateUserRole(userId: string, role: string): Promise<User> {
  try {
    const { data } = await apiClient.patch<User>(`/users/${userId}/role`, { role })
    return data
  } catch {
    const user = mockUsers.find((u) => u.id === userId)
    if (user) {
      return { ...user, role: role as User['role'] }
    }
    return { ...mockUsers[0], id: userId, role: role as User['role'] }
  }
}

export async function deactivateUser(userId: string): Promise<void> {
  try {
    await apiClient.patch(`/users/${userId}/deactivate`)
  } catch {
    // Mock: silently succeed
  }
}
