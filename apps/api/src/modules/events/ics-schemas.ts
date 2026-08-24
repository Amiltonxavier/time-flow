import { z } from 'zod'
import { EVENT_TYPES } from '@timeflow/types'

export const importIcsParamsSchema = z.object({
  calendarId: z.string().uuid('ID de agenda inválido')
})

export const importIcsBodySchema = z.object({
  defaultType: z.enum(EVENT_TYPES).default('APPOINTMENT'),
  skipDuplicates: z.boolean().default(true)
})

export type ImportIcsBody = z.infer<typeof importIcsBodySchema>
