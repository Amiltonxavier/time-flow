import { z } from 'zod'
import { PARTICIPANT_STATUSES, PARTICIPANT_TYPES } from '@timeflow/types'

export const addParticipantBodySchema = z
  .object({
    personId: z.string().uuid().optional(),
    name: z.string().trim().min(2).max(160).optional(),
    email: z.email('E-mail inválido').optional(),
    type: z.enum(PARTICIPANT_TYPES).default('GUEST'),
    role: z.string().trim().min(1).max(80).optional(),
    status: z.enum(PARTICIPANT_STATUSES).default('PENDING')
  })
  .refine((p) => !(p.type === 'PERSON' && !p.personId), {
    message: 'Participantes do tipo PERSON exigem personId',
    path: ['personId']
  })
  .refine(
    (p) => p.type !== 'EXTERNAL' && p.type !== 'GUEST' || p.personId !== undefined || p.name !== undefined || p.email !== undefined,
    {
      message: 'Participantes externos/convidados exigem nome ou e-mail',
      path: ['name']
    }
  )

export const updateParticipantBodySchema = z.object({
  role: z.string().trim().min(1).max(80).optional(),
  status: z.enum(PARTICIPANT_STATUSES).optional(),
  name: z.string().trim().min(2).max(160).optional(),
  email: z.email('E-mail inválido').optional()
})

export const participantParamsSchema = z.object({
  eventId: z.string().uuid('ID de evento inválido'),
  participantId: z.string().uuid('ID de participante inválido')
})