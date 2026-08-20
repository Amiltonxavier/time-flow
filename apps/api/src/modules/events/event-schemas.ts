import { z } from 'zod'
import { EVENT_PRIORITIES, EVENT_TYPES } from '@timeflow/types'
import { isoDateTimeSchema, paginationQuerySchema } from '@timeflow/validation'

const marginsSchema = z
  .object({
    preparationMargin: z.number().int().min(0, 'Margens não podem ser negativas').default(0),
    delayMargin: z.number().int().min(0, 'Margens não podem ser negativas').default(0),
    closingMargin: z.number().int().min(0, 'Margens não podem ser negativas').default(0)
  })
  .default({ preparationMargin: 0, delayMargin: 0, closingMargin: 0 })

export const createEventBodySchema = z
  .object({
    calendarId: z.string().uuid('ID de agenda inválido'),
    locationId: z.string().uuid().optional(),
    title: z.string().trim().min(1, 'Título obrigatório').max(200),
    description: z.string().max(2000).optional(),
    type: z.enum(EVENT_TYPES, { message: 'Tipo de evento inválido' }),
    startAt: isoDateTimeSchema,
    endAt: isoDateTimeSchema,
    estimatedDuration: z.number().int().positive('Duração deve ser positiva').optional(),
    preparationMargin: z.number().int().min(0).default(0),
    delayMargin: z.number().int().min(0).default(0),
    closingMargin: z.number().int().min(0).default(0),
    priority: z.enum(EVENT_PRIORITIES).default('NORMAL'),
    isPrivate: z.boolean().default(false),
    allowsOverlap: z.boolean().default(false)
  })
  .refine((e) => new Date(e.endAt) > new Date(e.startAt), {
    message: 'endAt deve ser posterior a startAt',
    path: ['endAt']
  })

export const updateEventBodySchema = z.object({
  title: z.string().trim().min(1).max(200).optional(),
  description: z.string().max(2000).nullable().optional(),
  locationId: z.string().uuid().nullable().optional(),
  type: z.enum(EVENT_TYPES).optional(),
  priority: z.enum(EVENT_PRIORITIES).optional(),
  isPrivate: z.boolean().optional(),
  allowsOverlap: z.boolean().optional(),
  estimatedDuration: z.number().int().positive().nullable().optional(),
  preparationMargin: z.number().int().min(0).optional(),
  delayMargin: z.number().int().min(0).optional(),
  closingMargin: z.number().int().min(0).optional()
})

export const postponeBodySchema = z.object({
  newStartAt: isoDateTimeSchema,
  newEndAt: isoDateTimeSchema,
  reason: z.string().trim().min(3, 'Motivo obrigatório (mínimo 3 caracteres)').max(500)
}).refine((e) => new Date(e.newEndAt) > new Date(e.newStartAt), {
  message: 'newEndAt deve ser posterior a newStartAt',
  path: ['newEndAt']
})

export const rescheduleBodySchema = postponeBodySchema

export const cancelBodySchema = z.object({
  reason: z.string().trim().min(3, 'Motivo obrigatório (mínimo 3 caracteres)').max(500)
})

export const confirmBodySchema = z.object({
  reason: z.string().trim().min(1).max(500).optional()
})

export const listEventsQuerySchema = paginationQuerySchema.extend({
  calendarId: z.string().uuid().optional(),
  personId: z.string().uuid().optional(),
  from: isoDateTimeSchema.optional(),
  to: isoDateTimeSchema.optional(),
  type: z.enum(EVENT_TYPES).optional(),
  status: z.enum(['DRAFT', 'REQUESTED', 'CONFIRMED', 'IN_PROGRESS', 'COMPLETED', 'CANCELLED', 'NO_SHOW']).optional(),
  locationId: z.string().uuid().optional()
})

export const eventParamsSchema = z.object({ id: z.string().uuid('ID inválido') })

export type CreateEventBody = z.infer<typeof createEventBodySchema>
export type UpdateEventBody = z.infer<typeof updateEventBodySchema>
export type PostponeBody = z.infer<typeof postponeBodySchema>
export type CancelBody = z.infer<typeof cancelBodySchema>

export { marginsSchema }