import { QueryClientProvider } from '@tanstack/react-query'
import { TooltipProvider } from '@/shared/components/tooltip'
import { queryClient } from '@/core/query/query-client'
import { Toaster } from './toaster'

export function AppProviders({ children }: { children: React.ReactNode }) {
  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider delayDuration={300}>
        {children}
        <Toaster />
      </TooltipProvider>
    </QueryClientProvider>
  )
}