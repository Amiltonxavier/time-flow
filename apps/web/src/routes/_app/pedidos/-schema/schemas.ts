import { z } from 'zod'

export const meetingRequestFormSchema = z
  .object({
    calendarId: z.string().uuid('Selecione a agenda'),
    title: z.string().trim().min(1, 'Título obrigatório').max(200),
    description: z.string().max(2000).optional(),
    requestedStartAt: z.string().min(1, 'Data de início obrigatória'),
    requestedEndAt: z.string().min(1, 'Data de fim obrigatória'),
    expiresAt: z.string().optional()
  })
  .refine((values) => new Date(values.requestedEndAt) > new Date(values.requestedStartAt), {
    message: 'O fim deve ser posterior ao início',
    path: ['requestedEndAt']
  })

export type MeetingRequestFormValues = z.infer<typeof meetingRequestFormSchema>

export const declineFormSchema = z.object({
  reason: z.string().trim().min(3, 'Motivo obrigatório (mínimo 3 caracteres)').max(500)
})

export type DeclineFormValues = z.infer<typeof declineFormSchema>

export const rescheduleRequestFormSchema = z
  .object({
    requestedStartAt: z.string().min(1, 'Data de início obrigatória'),
    requestedEndAt: z.string().min(1, 'Data de fim obrigatória')
  })
  .refine((values) => new Date(values.requestedEndAt) > new Date(values.requestedStartAt), {
    message: 'O fim deve ser posterior ao início',
    path: ['requestedEndAt']
  })

export type RescheduleRequestFormValues = z.infer<typeof rescheduleRequestFormSchema>