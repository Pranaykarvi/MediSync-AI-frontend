import axios from 'axios'
import { toast } from 'sonner'
import { getApiAuthHeaders } from './auth'

const apiClient = axios.create({
  baseURL: process.env.NEXT_PUBLIC_API_BASE_URL || 'http://localhost:8000/api/v1',
  headers: { 'Content-Type': 'application/json' },
  timeout: 30000,
})

apiClient.interceptors.request.use(async (config) => {
  const authHeaders = await getApiAuthHeaders()
  Object.assign(config.headers, authHeaders)
  return config
})

apiClient.interceptors.response.use(
  (response) => response,
  (error: unknown) => {
    if (axios.isAxiosError(error)) {
      if (!error.response) {
        toast.error('Cannot reach the MediSync API — is the backend running?')
      } else if (error.response.status >= 500) {
        const data = error.response.data as { error?: string; message?: string } | undefined
        toast.error(data?.message || data?.error || 'Server error — please try again')
      }
    }
    return Promise.reject(error)
  }
)

export default apiClient
