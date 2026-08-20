import { z } from 'zod'
import { paginationQuerySchema } from '@timeflow/validation'
import { USER_STATUSES } from '@timeflow/types'

export const createUserBodySchema = z.object({
  name: z.string().trim().min(2).max(120),
  email: z.email('E-mail inválido'),
  password: z.string().min(8, 'A palavra-passe deve ter pelo menos 8 caracteres').max(128),
  roleIds: z.array(z.string().uuid()).optional()
})

export const updateUserBodySchema = z.object({
  name: z.string().trim().min(2).max(120).optional(),
  email: z.email('E-mail inválido').optional(),
  password: z.string().min(8).max(128).optional(),
  status: z.enum(USER_STATUSES).optional()
})

export const listUsersQuerySchema = paginationQuerySchema.extend({
  search: z.string().trim().min(1).max(100).optional(),
  status: z.enum(USER_STATUSES).optional()
})

export const userParamsSchema = z.object({ id: z.string().uuid('ID inválido') })