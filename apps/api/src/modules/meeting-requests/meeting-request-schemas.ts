import { z } from 'zod'
import { isoDateTimeSchema, paginationQuerySchema } from '@timeflow/validation'
import { MEETING_REQUEST_STATUSES } from '@timeflow/types'

const slotSchema = z.object({
  startAt: isoDateTimeSchema,
  endAt: isoDateTimeSchema
})

export const createMeetingRequestBodySchema = z.object({
  calendarId: z.string().uuid('ID de agenda inválido'),
  title: z.string().trim().min(1, 'Título obrigatório').max(200),
  description: z.string().max(2000).optional(),
  requestedStartAt: isoDateTimeSchema,
  requestedEndAt: isoDateTimeSchema,
  suggestedSlots: z.array(slotSchema).max(5).optional(),
  expiresAt: isoDateTimeSchema.optional()
}).refine((m) => new Date(m.requestedEndAt) > new Date(m.requestedStartAt), {
  message: 'requestedEndAt deve ser posterior a requestedStartAt',
  path: ['requestedEndAt']
})

export const decideMeetingRequestBodySchema = z.object({
  reason: z.string().trim().min(3, 'Motivo obrigatório (mínimo 3 caracteres)').max(500)
})

export const rescheduleMeetingRequestBodySchema = z.object({
  requestedStartAt: isoDateTimeSchema,
  requestedEndAt: isoDateTimeSchema,
  suggestedSlots: z.array(slotSchema).max(5).optional()
}).refine((m) => new Date(m.requestedEndAt) > new Date(m.requestedStartAt), {
  message: 'requestedEndAt deve ser posterior a requestedStartAt',
  path: ['requestedEndAt']
})

export const listMeetingRequestsQuerySchema = paginationQuerySchema.extend({
  status: z.enum(MEETING_REQUEST_STATUSES).optional(),
  calendarId: z.string().uuid().optional()
})

export const meetingRequestParamsSchema = z.object({ id: z.string().uuid('ID inválido') })