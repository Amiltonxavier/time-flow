import { useMutation } from '@tanstack/react-query'
import { toast } from 'sonner'
import { ApiError, api } from '@/core/http/api-client'
import { establishSession, terminateSession } from '@/core/auth/session'
import { refreshTokenCookie } from '@/core/auth/refresh-token-cookie'
import { clearQueryCache } from '@/core/query/query-client'
import { forgotPassword, login, register, resetPassword, verifyEmail } from '../-services/auth.service'

export function useLogin() {
  return useMutation({
    mutationFn: async ({ email, password }: { email: string; password: string }) => {
      const { data } = await login(email, password)
      const { tokens, user } = data
      establishSession(tokens.accessToken, tokens.refreshToken, user)
      clearQueryCache()
      return user
    },
    onError: (error) => {
      if (error instanceof ApiError) {
        if (error.code === 'AUTH_INVALID_CREDENTIALS') {
          toast.error('E-mail ou palavra-passe incorretos.')
          return
        }
        if (error.code === 'AUTH_ACCOUNT_INACTIVE') {
          toast.error('Conta inativa — contacte o administrador.')
          return
        }
        toast.error(error.message)
        return
      }
      toast.error('Não foi possível iniciar sessão.')
    }
  })
}

export function useRegister() {
  return useMutation({
    mutationFn: async (values: { name: string; email: string; password: string; organizationName?: string }) => {
      const { data } = await register(values)
      const { tokens, user } = data
      establishSession(tokens.accessToken, tokens.refreshToken, user)
      clearQueryCache()
      return user
    },
    onError: (error) => {
      toast.error(error instanceof ApiError ? error.message : 'Não foi possível criar a conta.')
    }
  })
}

export function useVerifyEmail() {
  return useMutation({
    mutationFn: verifyEmail,
    onSuccess: () => toast.success('E-mail verificado com sucesso.'),
    onError: (error) =>
      toast.error(error instanceof ApiError ? error.message : 'Não foi possível verificar o e-mail.')
  })
}

export function useForgotPassword() {
  return useMutation({
    mutationFn: forgotPassword,
    onError: (error) => {
      toast.error(error instanceof ApiError ? error.message : 'Não foi possível enviar o pedido.')
    }
  })
}

export function useResetPassword() {
  return useMutation({
    mutationFn: ({ token, newPassword }: { token: string; newPassword: string }) =>
      resetPassword(token, newPassword),
    onError: (error) => {
      toast.error(error instanceof ApiError ? error.message : 'Não foi possível redefinir a palavra-passe.')
    }
  })
}

export function useLogout() {
  return useMutation({
    mutationFn: async ({ allDevices = false }: { allDevices?: boolean } = {}) => {
      const refreshToken = refreshTokenCookie.get()
      try {
        if (allDevices) {
          await api.post('/auth/logout-all', undefined, { skipRefreshRetry: true })
        } else if (refreshToken) {
          await api.post('/auth/logout', { refreshToken }, {
            skipAuth: true,
            skipRefreshRetry: true
          })
        }
      } catch {
        // termina a sessão local mesmo que a revogação no servidor falhe
      }
      terminateSession()
      clearQueryCache()
    }
  })
}
