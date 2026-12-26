'use client'

import { QueryClientProvider } from '@tanstack/react-query'
import { ReactQueryDevtools } from '@tanstack/react-query-devtools'
import { getQueryClient } from '@/lib/query/makeQueryClient'

export function Providers({ children }: { children: React.ReactNode }) {
  // Not useState: if a component suspends before the first render commits,
  // React drops that state and a new, empty client would be made.
  const queryClient = getQueryClient()

  return (
    <QueryClientProvider client={queryClient}>
      {children}
      {/* Left out of production builds by the package itself. */}
      <ReactQueryDevtools buttonPosition="top-right" />
    </QueryClientProvider>
  )
}
