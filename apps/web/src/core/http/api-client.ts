import type { ApiMeta } from '@timeflow/types'
import { tokenCookie } from '../auth/token-cookie'
import { refreshAccessToken, terminateSession } from '../auth/session'
import { API_BASE, API_PREFIX } from '../config/env'

const REQUEST_TIMEOUT = 15_000

export interface ApiErrorBody {
  code: string
  message: string
  details?: unknown
  requestId?: string
}

export class ApiError extends Error {
  code: string
  status: number
  details: unknown
  requestId?: string

  constructor(status: number, body: ApiErrorBody) {
    super(body.message || 'Ocorreu um erro inesperado.')
    this.name = 'ApiError'
    this.code = body.code || 'UNKNOWN_ERROR'
    this.status = status
    this.details = body.details
    this.requestId = body.requestId
  }

  isNetworkError(): boolean {
    return this.code === 'NETWORK_ERROR'
  }

  isConflict(): boolean {
    return this.code === 'EVENT_CONFLICT'
  }

  isConcurrentModification(): boolean {
    return this.code === 'EVENT_CONCURRENT_MODIFICATION'
  }
}

export interface ApiSuccess<T> {
  success: true
  data: T
  meta?: ApiMeta
}

/**
 * Redireciona para o login quando a sessão não pode ser recuperada,
 * limpando toda a sessão local (tokens + utilizador + estado).
 */
function redirectToLogin(): void {
  terminateSession()
  if (!window.location.pathname.startsWith('/login')) {
    const redirect = encodeURIComponent(window.location.pathname + window.location.search)
    window.location.assign(`/login?reason=session-expired&redirect=${redirect}`)
  }
}


interface RequestOptions extends Omit<RequestInit, 'body'> {
  body?: unknown
  timeoutMs?: number
  skipAuth?: boolean
  skipRefreshRetry?: boolean
  raw?: boolean
}

export async function apiRequest<T>(
  path: string,
  options: RequestOptions = {}
): Promise<ApiSuccess<T>> {
  const {
    body,
    timeoutMs = REQUEST_TIMEOUT,
    skipAuth = false,
    skipRefreshRetry = false,
    headers,
    ...rest
  } = options

  const controller = new AbortController()
  const timeoutId = window.setTimeout(() => controller.abort(), timeoutMs)

  const buildHeaders = (): HeadersInit => {
    const h: Record<string, string> = { ...(headers as Record<string, string>) }
    if (body !== undefined && !(body instanceof FormData)) h['Content-Type'] = 'application/json'
    if (!skipAuth) {
      const token = tokenCookie.get()
      if (token) h['Authorization'] = `Bearer ${token}`
    }
    return h
  }

  const doFetch = async (): Promise<Response> => {
    return fetch(`${API_BASE}${API_PREFIX}${path}`, {
      ...rest,
      headers: buildHeaders(),
      body: body === undefined ? undefined : body instanceof FormData ? body : JSON.stringify(body),
      signal: controller.signal
    })
  }

  const normalizeError = async (response: Response): Promise<ApiError> => {
    let parsed: { error?: ApiErrorBody } | null = null
    try {
      parsed = (await response.json()) as { error?: ApiErrorBody }
    } catch {
      parsed = null
    }
    if (parsed?.error) {
      return new ApiError(response.status, parsed.error)
    }
    return new ApiError(response.status, {
      code: 'UNKNOWN_ERROR',
      message: 'Ocorreu um erro inesperado no servidor.'
    })
  }

  try {
    let response = await doFetch()

    if (response.status === 401 && !skipAuth && !skipRefreshRetry) {
      const refreshed = await refreshAccessToken()
      if (refreshed) {
        response = await doFetch()
      } else {
        redirectToLogin()
        throw new ApiError(401, {
          code: 'AUTH_TOKEN_INVALID',
          message: 'A sua sessão expirou. Inicie sessão novamente.'
        })
      }
    }

    if (response.status === 429) {
      const retryAfter = response.headers.get('Retry-After')
      const waitMs = retryAfter ? Math.min(Number(retryAfter) * 1000 || 2000, 10_000) : 2000
      await new Promise((resolve) => setTimeout(resolve, waitMs))
      response = await doFetch()
      if (response.status === 429) {
        throw new ApiError(429, {
          code: 'RATE_LIMIT_EXCEEDED',
          message: 'Demasiados pedidos. Tente novamente dentro de alguns instantes.'
        })
      }
    }

    if (!response.ok) {
      throw await normalizeError(response)
    }

    if (response.status === 204) {
      return { success: true, data: undefined as T }
    }

    const json = (await response.json()) as ApiSuccess<T>
    if (!json.success) {
      throw new ApiError(response.status, {
        code: 'UNKNOWN_ERROR',
        message: 'Ocorreu um erro inesperado no servidor.'
      })
    }
    return json
  } catch (error) {
    if (error instanceof ApiError) throw error
    if (error instanceof DOMException && error.name === 'AbortError') {
      throw new ApiError(0, {
        code: 'NETWORK_ERROR',
        message: 'O pedido demorou demasiado tempo. Verifique a ligação e tente novamente.'
      })
    }
    throw new ApiError(0, {
      code: 'NETWORK_ERROR',
      message: 'Sem ligação ao servidor. Verifique a sua ligação à internet.'
    })
  } finally {
    window.clearTimeout(timeoutId)
  }
}

export function buildQuery(
  params: Record<string, string | number | boolean | null | undefined>
): string {
  const search = new URLSearchParams()
  for (const [key, value] of Object.entries(params)) {
    if (value !== null && value !== undefined && value !== '') {
      search.set(key, String(value))
    }
  }
  const qs = search.toString()
  return qs ? `?${qs}` : ''
}

/** Helper único de paginação: constrói ?page=&limit= e tipa o meta. */
export function paginationParams(page: number, limit: number): string {
  return buildQuery({ page, limit })
}

export const api = {
  get: <T>(path: string, options?: RequestOptions) => apiRequest<T>(path, { ...options, method: 'GET' }),
  post: <T>(path: string, body?: unknown, options?: RequestOptions) =>
    apiRequest<T>(path, { ...options, method: 'POST', body }),
  put: <T>(path: string, body?: unknown, options?: RequestOptions) =>
    apiRequest<T>(path, { ...options, method: 'PUT', body }),
  patch: <T>(path: string, body?: unknown, options?: RequestOptions) =>
    apiRequest<T>(path, { ...options, method: 'PATCH', body }),
  delete: <T>(path: string, options?: RequestOptions) =>
    apiRequest<T>(path, { ...options, method: 'DELETE' })
}