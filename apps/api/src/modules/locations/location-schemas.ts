import { z } from 'zod'
import { LOCATION_TYPES } from '@timeflow/types'
import { paginationQuerySchema } from '@timeflow/validation'

export const createLocationBodySchema = z.object({
  name: z.string().trim().min(2).max(160),
  type: z.enum(LOCATION_TYPES).default('OTHER'),
  address: z.string().trim().min(2).max(300).optional(),
  capacity: z.number().int().positive().optional()
})

export const updateLocationBodySchema = z.object({
  name: z.string().trim().min(2).max(160).optional(),
  type: z.enum(LOCATION_TYPES).optional(),
  address: z.string().trim().min(2).max(300).nullable().optional(),
  capacity: z.number().int().positive().nullable().optional(),
  isActive: z.boolean().optional()
})

export const listLocationsQuerySchema = paginationQuerySchema.extend({
  search: z.string().trim().min(1).max(100).optional(),
  type: z.enum(LOCATION_TYPES).optional()
})

export const locationParamsSchema = z.object({ id: z.string().uuid('ID inválido') })