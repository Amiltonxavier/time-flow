import z from "zod"

export const registerFormSchema = z.object({
  name: z.string().trim().min(2, 'Nome deve ter pelo menos 2 caracteres').max(120),
  email: z.string().email('E-mail inválido').trim(),
  password: z
    .string()
    .min(8, 'Mínimo de 8 caracteres')
    .max(128)
    .regex(/[A-Za-z]/, 'Deve conter letras')
    .regex(/[0-9]/, 'Deve conter números'),
  organizationName: z.string().trim().min(2, 'Nome da organização demasiado curto').max(160).optional()
})

export type RegisterForm = z.infer<typeof registerFormSchema>