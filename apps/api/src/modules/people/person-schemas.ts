import { z } from 'zod'
import { paginationQuerySchema } from '@timeflow/validation'
import { PERSON_STATUSES } from '@timeflow/types'

export const createPersonBodySchema = z.object({
  name: z.string().trim().min(2).max(160),
  title: z.string().trim().min(1).max(120).optional(),
  email: z.email('E-mail inválido').optional(),
  phone: z.string().trim().min(5).max(30).optional(),
  timezone: z.string().trim().min(1).max(64).default('UTC'),
  status: z.enum(PERSON_STATUSES).default('ACTIVE')
})

export const updatePersonBodySchema = z.object({
  name: z.string().trim().min(2).max(160).optional(),
  title: z.string().trim().min(1).max(120).optional(),
  email: z.email('E-mail inválido').optional(),
  phone: z.string().trim().min(5).max(30).optional(),
  timezone: z.string().trim().min(1).max(64).optional(),
  status: z.enum(PERSON_STATUSES).optional()
})

export const listPeopleQuerySchema = paginationQuerySchema.extend({
  search: z.string().trim().min(1).max(100).optional(),
  status: z.enum(PERSON_STATUSES).optional()
})

export const personParamsSchema = z.object({ id: z.string().uuid('ID inválido') })