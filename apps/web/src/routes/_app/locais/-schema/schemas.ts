import { z } from 'zod'
import { LOCATION_TYPES } from '@timeflow/types'

export const locationFormSchema = z.object({
  name: z.string().trim().min(1, 'Nome obrigatório').max(160),
  type: z.enum(LOCATION_TYPES, { message: 'Tipo inválido' }),
  address: z.string().max(300).optional(),
  capacity: z.number().int().min(1, 'Capacidade deve ser pelo menos 1').optional(),
  isActive: z.boolean()
})

export type LocationFormValues = z.infer<typeof locationFormSchema>