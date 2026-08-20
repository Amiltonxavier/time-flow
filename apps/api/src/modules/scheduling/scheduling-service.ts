import { z } from 'zod'
import { isoDateTimeSchema } from '@timeflow/validation'
import { availabilityService } from '../availability/availability-service.js'

const availableSlotsBodySchema = z.object({
  personId: z.string().uuid().optional(),
  calendarId: z.string().uuid().optional(),
  from: isoDateTimeSchema,
  to: isoDateTimeSchema,
  durationMinutes: z.number().int().positive('A duração deve ser positiva'),
  preparationMargin: z.number().int().min(0).default(0),
  delayMargin: z.number().int().min(0).default(0),
  closingMargin: z.number().int().min(0).default(0),
  stepMinutes: z.number().int().min(5).max(120).default(15),
  allowOverlap: z.boolean().default(false)
}).refine((q) => q.personId || q.calendarId, {
  message: 'Indique personId ou calendarId',
  path: ['personId']
}).refine((q) => new Date(q.to) > new Date(q.from), {
  message: 'to deve ser posterior a from',
  path: ['to']
})

const checkConflictBodySchema = z.object({
  calendarId: z.string().uuid(),
  startAt: isoDateTimeSchema,
  endAt: isoDateTimeSchema,
  preparationMargin: z.number().int().min(0).default(0),
  delayMargin: z.number().int().min(0).default(0),
  closingMargin: z.number().int().min(0).default(0),
  ignoreEventId: z.string().uuid().optional()
}).refine((q) => new Date(q.endAt) > new Date(q.startAt), {
  message: 'endAt deve ser posterior a startAt',
  path: ['endAt']
})

export { availableSlotsBodySchema, checkConflictBodySchema }

export async function findAvailableSlots(actor: { organizationId: string }, body: z.infer<typeof availableSlotsBodySchema>) {
  return availabilityService.findAvailableSlots({
    organizationId: actor.organizationId,
    personId: body.personId,
    calendarId: body.calendarId,
    from: new Date(body.from),
    to: new Date(body.to),
    durationMinutes: body.durationMinutes,
    preparationMargin: body.preparationMargin,
    delayMargin: body.delayMargin,
    closingMargin: body.closingMargin,
    stepMinutes: body.stepMinutes,
    allowOverlap: body.allowOverlap
  })
}

export async function checkConflict(actor: { organizationId: string }, body: z.infer<typeof checkConflictBodySchema>) {
  return availabilityService.checkConflict({
    organizationId: actor.organizationId,
    calendarId: body.calendarId,
    startAt: new Date(body.startAt),
    endAt: new Date(body.endAt),
    preparationMargin: body.preparationMargin,
    delayMargin: body.delayMargin,
    closingMargin: body.closingMargin,
    ignoreEventId: body.ignoreEventId
  })
}