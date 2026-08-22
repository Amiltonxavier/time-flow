import { describe, it, expect, vi, beforeEach } from 'vitest'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { renderHook, waitFor } from '@testing-library/react'
import type { ReactNode } from 'react'

vi.mock('@/core/http/api-client', () => {
  class MockApiError extends Error {
    status: number
    code?: string
    constructor(message: string, status = 400, code?: string) {
      super(message)
      this.status = status
      this.code = code
    }
  }
  const store = new Map<string, unknown>()
  const api = {
    get: vi.fn((url: string) => {
      if (url === '/roles') {
        return Promise.resolve({
          data: [
            { id: 'role-admin', name: 'Administrador', key: 'ADMIN', isSystem: true },
            { id: 'role-member', name: 'Membro', key: 'MEMBER', isSystem: true }
          ]
        })
      }
      return Promise.resolve({ data: [] })
    }),
    post: vi.fn((url: string, body?: unknown) => {
      store.set(`POST ${url}`, body)
      return Promise.resolve({ data: { id: 'new-id' } })
    }),
    patch: vi.fn((url: string, body?: unknown) => {
      store.set(`PATCH ${url}`, body)
      return Promise.resolve({ data: { id: url.split('/').pop() } })
    }),
    put: vi.fn((url: string, body?: unknown) => {
      store.set(`PUT ${url}`, body)
      return Promise.resolve({ data: { ok: true } })
    }),
    delete: vi.fn().mockResolvedValue({ data: {} })
  }
  return { api, ApiError: MockApiError }
})

import { api } from '@/core/http/api-client'
import { useCreateUser, useUpdateUser } from '@/routes/_app/utilizadores/-queries'

const mockApi = vi.mocked(api, true)

function createWrapper() {
  const queryClient = new QueryClient({
    defaultOptions: { queries: { retry: false }, mutations: { retry: false } }
  })
  return ({ children }: { children: ReactNode }) => (
    <QueryClientProvider client={queryClient}>{children}</QueryClientProvider>
  )
}

beforeEach(() => {
  vi.clearAllMocks()
})

describe('useCreateUser', () => {
  it('resolve o papel pela key e envia roleIds[]', async () => {
    const { result } = renderHook(() => useCreateUser(), { wrapper: createWrapper() })

    await result.current.mutateAsync({ name: 'Ana', email: 'ana@x.pt', password: 'secret12', role: 'MEMBER' })

    expect(mockApi.get).toHaveBeenCalledWith('/roles')
    expect(mockApi.post).toHaveBeenCalledWith('/users', {
      name: 'Ana',
      email: 'ana@x.pt',
      password: 'secret12',
      roleIds: ['role-member']
    })
    await waitFor(() => expect(result.current.isSuccess).toBe(true))
  })
})

describe('useUpdateUser', () => {
  it('sem mudança de papel chama apenas PATCH', async () => {
    const { result } = renderHook(() => useUpdateUser(), { wrapper: createWrapper() })

    await result.current.mutateAsync({
      id: 'u1',
      payload: { name: 'Novo' },
      currentRoleKey: 'MEMBER',
      nextRoleKey: 'MEMBER'
    })

    expect(mockApi.patch).toHaveBeenCalledWith('/users/u1', { name: 'Novo' })
    expect(mockApi.put).not.toHaveBeenCalled()
  })

  it('com mudança de papel sincroniza via PUT /roles/users/:id/roles', async () => {
    const { result } = renderHook(() => useUpdateUser(), { wrapper: createWrapper() })

    await result.current.mutateAsync({
      id: 'u1',
      payload: {},
      currentRoleKey: 'MEMBER',
      nextRoleKey: 'ADMIN'
    })

    expect(mockApi.patch).toHaveBeenCalledWith('/users/u1', {})
    expect(mockApi.put).toHaveBeenCalledWith('/roles/users/u1/roles', { roleIds: ['role-admin'] })
  })

  it('papel atribuído a utilizador sem papel também sincroniza', async () => {
    const { result } = renderHook(() => useUpdateUser(), { wrapper: createWrapper() })

    await result.current.mutateAsync({ id: 'u2', payload: {}, currentRoleKey: undefined, nextRoleKey: 'MEMBER' })

    expect(mockApi.put).toHaveBeenCalledWith('/roles/users/u2/roles', { roleIds: ['role-member'] })
  })
})
