import { z } from 'zod'

export const roleFormSchema = z.object({
  name: z.string().trim().min(1, 'Nome obrigatório').max(120),
  key: z
    .string()
    .trim()
    .min(2, 'Chave obrigatória')
    .max(60)
    .regex(/^[A-Z_]+$/, 'A chave deve conter apenas letras maiúsculas e underscores'),
  description: z.string().max(500).optional(),
  permissionKeys: z.array(z.string())
})

export type RoleFormValues = z.infer<typeof roleFormSchema>
