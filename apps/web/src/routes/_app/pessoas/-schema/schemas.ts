import { z } from 'zod'
import { PERSON_STATUSES } from '@timeflow/types'

export const personFormSchema = z.object({
  name: z.string().trim().min(1, 'Nome obrigatório').max(200),
  title: z.string().trim().max(120).optional(),
  email: z.string().email('Email inválido').trim().max(320).optional().or(z.literal('')),
  phone: z.string().trim().min(5).max(30).optional().or(z.literal('')),
  timezone: z.string().trim().min(1).max(64),
  status: z.enum(PERSON_STATUSES)
})

export type PersonFormValues = z.infer<typeof personFormSchema>