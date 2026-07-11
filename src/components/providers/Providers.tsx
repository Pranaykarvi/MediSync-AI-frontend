'use client'

import { useState } from 'react'
import { ClerkProvider } from '@clerk/nextjs'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { Toaster } from 'sonner'
import { ApiAuthBridge } from '@/components/providers/ApiAuthBridge'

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
      <ApiAuthBridge />
      {children}
      <Toaster
        theme="light"
        position="top-right"
        toastOptions={{
          classNames: {
            toast: 'border border-[var(--border-primary)] bg-white text-[var(--foreground)]',
          },
        }}
      />
    </QueryClientProvider>
  )
}

export function Providers({ children }: { children: React.ReactNode }) {
  if (!clerkPublishableKey) {
    return <AppProviders>{children}</AppProviders>
  }

  return (
    <ClerkProvider publishableKey={clerkPublishableKey}>
      <AppProviders>{children}</AppProviders>
    </ClerkProvider>
  )
}
