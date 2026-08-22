import { api } from '@/core/http/api-client'
import type { AuthUser } from '@/core/store/user-store'

export interface AuthTokens {
  accessToken: string
  refreshToken: string
  expiresIn: number
}

export interface LoginResult {
  user: AuthUser
  tokens: AuthTokens
}

export interface ForgotPasswordResult {
  resetToken?: string
}

export function login(email: string, password: string): Promise<{ data: LoginResult }> {
  return api.post<LoginResult>('/auth/login', { email, password }, { skipRefreshRetry: true })
}

export function register(data: {
  name: string
  email: string
  password: string
  organizationName?: string
}): Promise<{ data: LoginResult }> {
  return api.post<LoginResult>('/auth/register', data, { skipRefreshRetry: true })
}

export function fetchMe(): Promise<{ data: AuthUser }> {
  return api.get<AuthUser>('/auth/me')
}

export function verifyEmail(token: string): Promise<{ data: { verified: boolean } }> {
  return api.post<{ verified: boolean }>('/auth/verify-email', { token }, { skipRefreshRetry: true })
}

export function forgotPassword(email: string): Promise<{ data: ForgotPasswordResult }> {
  return api.post<ForgotPasswordResult>('/auth/forgot-password', { email }, { skipRefreshRetry: true })
}

export function resetPassword(token: string, newPassword: string): Promise<{ data: unknown }> {
  return api.post<unknown>('/auth/reset-password', { token, newPassword }, { skipRefreshRetry: true })
}