import { z } from 'zod'

export const idSchema = z.string().uuid('ID inválido')

export const paginationQuerySchema = z.object({
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(100).default(20)
})

export type PaginationQuery = z.infer<typeof paginationQuerySchema>

export const isoDateTimeSchema = z.string().datetime({
  offset: true,
  message: 'Data inválida — use ISO 8601 com offset (ex.: 2026-08-20T10:00:00+01:00)'
})

export const registerBodySchema = z.object({
  name: z.string().trim().min(2, 'Nome deve ter pelo menos 2 caracteres').max(120),
  email: z.email('E-mail inválido'),
  password: z.string().min(8, 'A palavra-passe deve ter pelo menos 8 caracteres').max(128),
  organizationName: z.string().trim().min(2).max(160).optional()
})

export const loginBodySchema = z.object({
  email: z.email('E-mail inválido'),
  password: z.string().min(1, 'Palavra-passe obrigatória')
})

export const refreshBodySchema = z.object({
  refreshToken: z.string().min(1, 'refreshToken obrigatório')
})

export const forgotPasswordBodySchema = z.object({
  email: z.email('E-mail inválido')
})

export const resetPasswordBodySchema = z.object({
  token: z.string().min(1, 'token obrigatório'),
  newPassword: z.string().min(8, 'A nova palavra-passe deve ter pelo menos 8 caracteres').max(128)
})

export const verifyEmailBodySchema = z.object({
  token: z.string().min(1, 'token obrigatório')
})

export type RegisterBody = z.infer<typeof registerBodySchema>
export type LoginBody = z.infer<typeof loginBodySchema>
export type RefreshBody = z.infer<typeof refreshBodySchema>
export type ResetPasswordBody = z.infer<typeof resetPasswordBodySchema>