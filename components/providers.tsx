'use client'

import { ClerkProvider } from '@clerk/nextjs'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { Toaster } from 'sonner'
import { useState } from 'react'

const clerkPublishableKey = process.env.NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY

function AppProviders({ children }: { children: React.ReactNode }) {
  const [queryClient] = useState(
    () =>
      new QueryClient({
        defaultOptions: {
          queries: {
            staleTime: 60 * 1000,
            retry: 1,
            refetchOnWindowFocus: false,
          },
        },
      })
  )

  return (
    <QueryClientProvider client={queryClient}>
      {children}
      <Toaster theme="dark" position="top-right" richColors />
    </QueryClientProvider>
  )
}

export function Providers({ children }: { children: React.ReactNode }) {
  // Allow local UI development without Clerk keys configured
  if (!clerkPublishableKey) {
    return <AppProviders>{children}</AppProviders>
  }

  return (
    <ClerkProvider publishableKey={clerkPublishableKey}>
      <AppProviders>{children}</AppProviders>
    </ClerkProvider>
  )
}
