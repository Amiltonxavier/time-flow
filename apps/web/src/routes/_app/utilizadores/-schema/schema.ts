import z from "zod"

export const userFormSchema = z.object({
  name: z.string().trim().min(1, 'Nome obrigatório').max(200),
  email: z.string().email('Email inválido').trim().max(320),
  password: z
    .string()
    .min(8, 'Mínimo de 8 caracteres')
    .max(128)
    .regex(/[A-Za-z]/, 'Deve conter letras')
    .regex(/[0-9]/, 'Deve conter números')
    .optional(),
  /** Chave do papel selecionado na UI; é convertido em roleId no mutation. */
  role: z.string().min(2, 'Papel obrigatório')
})

export type UserFormValues = z.infer<typeof userFormSchema>