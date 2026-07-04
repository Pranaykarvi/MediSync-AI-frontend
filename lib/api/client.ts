import axios, { AxiosError } from 'axios'

const apiClient = axios.create({
  baseURL: process.env.NEXT_PUBLIC_API_BASE_URL || 'http://localhost:8000/api/v1',
  timeout: 10000,
  headers: { 'Content-Type': 'application/json' },
})

// Request interceptor — inject Clerk session token on the client side.
// On the server side, token injection is handled per-call via Clerk's auth() helper.
apiClient.interceptors.request.use(
  async (config) => {
    // Only attempt token injection in a browser context
    if (typeof window !== 'undefined') {
      try {
        // Dynamically import to avoid SSR issues with @clerk/nextjs
        const { useAuth } = await import('@clerk/nextjs')
        // useAuth is only callable inside a React component, so we read
        // the token from the Clerk session cookie instead.
        const cookieToken = document.cookie
          .split('; ')
          .find((row) => row.startsWith('__session='))
          ?.split('=')[1]

        if (cookieToken) {
          config.headers.Authorization = `Bearer ${cookieToken}`
        }
      } catch {
        // Silently continue without auth header if Clerk is unavailable
      }
    }
    return config
  },
  (error: AxiosError) => Promise.reject(error)
)

// Response interceptor — normalize errors into a consistent shape
apiClient.interceptors.response.use(
  (response) => response,
  (error: AxiosError<{ detail?: string; message?: string }>) => {
    const status = error.response?.status
    const detail =
      error.response?.data?.detail ??
      error.response?.data?.message ??
      error.message ??
      'An unexpected error occurred'

    const normalizedError = {
      status,
      message: detail,
      originalError: error,
    }

    // Log 5xx errors for observability; suppress noisy 4xx in console
    if (status !== undefined && status >= 500) {
      console.error('[MediSync API] Server error:', normalizedError)
    }

    return Promise.reject(normalizedError)
  }
)

export default apiClient
