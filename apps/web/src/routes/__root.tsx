import { Outlet, createRootRouteWithContext } from '@tanstack/react-router'
import type { QueryClient } from '@tanstack/react-query'
import { AppProviders } from '@/app/providers'
import { ErrorState } from '@/shared/components/error-state'

export interface RouterContext {
  queryClient: QueryClient
}

export const Route = createRootRouteWithContext<RouterContext>()({
  component: RootComponent,
  notFoundComponent: () => (
    <div className="flex h-dvh items-center justify-center p-4">
      <ErrorState message="Página não encontrada." />
    </div>
  ),
  errorComponent: ({ error }) => (
    <div className="flex h-dvh items-center justify-center p-4">
      <ErrorState message={error instanceof Error ? error.message : 'Ocorreu um erro inesperado.'} />
    </div>
  )
})

function RootComponent() {
  return (
    <AppProviders>
      <Outlet />
    </AppProviders>
  )
}