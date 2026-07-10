'use client'

import axios from 'axios'

let tokenGetter: (() => Promise<string | null>) | null = null

export function setApiTokenGetter(getter: () => Promise<string | null>) {
  tokenGetter = getter
}

export async function getApiAuthHeaders(): Promise<Record<string, string>> {
  if (!tokenGetter) return {}
  const token = await tokenGetter()
  return token ? { Authorization: `Bearer ${token}` } : {}
}

export async function getApiAuthToken(): Promise<string | null> {
  if (!tokenGetter) return null
  return tokenGetter()
}
