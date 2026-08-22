import { z } from 'zod'
import { EVENT_PRIORITIES, EVENT_TYPES } from '@timeflow/types'

export const eventFormSchema = z
  .object({
    calendarId: z.string().uuid('Selecione a agenda'),
    locationId: z.string().uuid().nullable().optional(),
    title: z.string().trim().min(1, 'Título obrigatório').max(200),
    description: z.string().max(2000).optional(),
    type: z.enum(EVENT_TYPES, { message: 'Tipo de evento inválido' }),
    startAt: z.string().min(1, 'Data de início obrigatória'),
    endAt: z.string().min(1, 'Data de fim obrigatória'),
    estimatedDuration: z.number().int().positive().optional(),
    preparationMargin: z.number().int().min(0, 'Margens não podem ser negativas'),
    delayMargin: z.number().int().min(0, 'Margens não podem ser negativas'),
    closingMargin: z.number().int().min(0, 'Margens não podem ser negativas'),
    priority: z.enum(EVENT_PRIORITIES),
    isPrivate: z.boolean(),
    allowsOverlap: z.boolean(),
    _eventId: z.string().optional()
  })
  .refine((values) => new Date(values.endAt) > new Date(values.startAt), {
    message: 'O fim deve ser posterior ao início',
    path: ['endAt']
  })
  .refine((values) => new Date(values.startAt) >= new Date(Date.now() - 60_000), {
    message: 'Não é possível criar eventos no passado',
    path: ['startAt']
  })

export type EventFormValues = z.infer<typeof eventFormSchema>

export const cancelReasonSchema = z.object({
  reason: z.string().trim().min(3, 'Motivo obrigatório (mínimo 3 caracteres)').max(500)
})

export type CancelReasonForm = z.infer<typeof cancelReasonSchema>

export const rescheduleFormSchema = z
  .object({
    newStartAt: z.string().min(1, 'Nova data de início obrigatória'),
    newEndAt: z.string().min(1, 'Nova data de fim obrigatória'),
    reason: z.string().trim().min(3, 'Motivo obrigatório (mínimo 3 caracteres)').max(500)
  })
  .refine((values) => new Date(values.newEndAt) > new Date(values.newStartAt), {
    message: 'O fim deve ser posterior ao início',
    path: ['newEndAt']
  })

export type RescheduleForm = z.infer<typeof rescheduleFormSchema>