import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { RouterProvider, createRouter } from '@tanstack/react-router'
import { queryClient } from '@/core/query/query-client'
import { bootstrapSession, registerCrossTabSessionSync } from '@/core/auth/session'
import { applyTheme, useUi } from '@/app/theme'
import { routeTree } from './routeTree.gen'
import './styles/globals.css'
import './styles/data-table.css'

const router = createRouter({
  routeTree,
  context: { queryClient },
  defaultPreload: 'intent',
  scrollRestoration: true
})

declare module '@tanstack/react-router' {
  interface Register {
    router: typeof router
  }
}

async function bootstrap(): Promise<void> {
  applyTheme(useUi.getState().theme)
  useUi.subscribe((state) => applyTheme(state.theme))
  registerCrossTabSessionSync()
  await bootstrapSession()
  const root = document.getElementById('root')
  if (!root) throw new Error('Elemento #root não encontrado')
  createRoot(root).render(
    <StrictMode>
      <RouterProvider router={router} />
    </StrictMode>
  )
}

void bootstrap()