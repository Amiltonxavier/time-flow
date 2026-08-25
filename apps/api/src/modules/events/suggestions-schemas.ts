import { z } from 'zod'
import { EVENT_TYPES } from '@timeflow/types'
import { isoDateTimeSchema } from '@timeflow/validation'

export const eventSuggestionsBodySchema = z
  .object({
    calendarId: z.string().uuid().optional(),
    personId: z.string().uuid().optional(),
    eventType: z.enum(EVENT_TYPES, { message: 'Tipo de evento inválido' }),
    durationMinutes: z.number().int().positive('Duração deve ser positiva').max(480, 'Duração máxima de 8 horas'),
    from: isoDateTimeSchema,
    to: isoDateTimeSchema,
    preparationMargin: z.number().int().min(0).default(0),
    closingMargin: z.number().int().min(0).default(0)
  })
  .refine((data) => new Date(data.to) > new Date(data.from), {
    message: 'O período final deve ser posterior ao inicial',
    path: ['to']
  })
  .refine((data) => data.calendarId || data.personId, {
    message: 'Informe a agenda ou a pessoa',
    path: ['calendarId']
  })

export type EventSuggestionsBody = z.infer<typeof eventSuggestionsBodySchema>
