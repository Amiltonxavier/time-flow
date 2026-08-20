import { z } from 'zod'
import { CALENDAR_TYPES } from '@timeflow/types'

export const createCalendarBodySchema = z.object({
  personId: z.string().uuid('ID de pessoa inválido'),
  name: z.string().trim().min(2).max(120),
  type: z.enum(CALENDAR_TYPES).default('PROFESSIONAL'),
  timezone: z.string().trim().min(1).max(64).default('UTC'),
  color: z.string().trim().max(20).optional(),
  isDefault: z.boolean().default(false),
  settings: z.record(z.string(), z.unknown()).optional()
})

export const updateCalendarBodySchema = z.object({
  name: z.string().trim().min(2).max(120).optional(),
  type: z.enum(CALENDAR_TYPES).optional(),
  timezone: z.string().trim().min(1).max(64).optional(),
  color: z.string().trim().max(20).optional(),
  isDefault: z.boolean().optional(),
  status: z.enum(['ACTIVE', 'INACTIVE', 'ARCHIVED']).optional(),
  settings: z.record(z.string(), z.unknown()).optional()
})

export const listCalendarsQuerySchema = z.object({
  personId: z.string().uuid().optional(),
  status: z.enum(['ACTIVE', 'INACTIVE', 'ARCHIVED']).optional(),
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(100).default(20)
})

export const calendarParamsSchema = z.object({ id: z.string().uuid('ID inválido') })

export const grantAccessBodySchema = z.object({
  userId: z.string().uuid('ID de utilizador inválido'),
  scope: z.enum(['read', 'write']).default('read')
})

export const workingHoursBodySchema = z.object({
  entries: z
    .array(
      z.object({
        dayOfWeek: z.number().int().min(1).max(7),
        startMinutes: z.number().int().min(0).max(1439),
        endMinutes: z.number().int().min(1).max(1440)
      })
    )
    .refine((entries) => entries.every((e) => e.startMinutes < e.endMinutes), {
      message: 'startMinutes deve ser inferior a endMinutes'
    })
    .max(7)
})