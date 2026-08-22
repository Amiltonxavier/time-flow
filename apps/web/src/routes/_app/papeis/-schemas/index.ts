import z from "zod"

export const roleFormSchema = z.object({
  name: z.string().trim().min(2, 'Nome obrigatório').max(80),
  key: z
    .string()
    .trim()
    .min(2, 'Chave obrigatória')
    .max(40)
    .regex(/^[A-Z0-9_]+$/, 'Use maiúsculas, dígitos e _ (ex.: GESTOR_PROJETOS)'),
  description: z.string().max(300).optional(),
  permissionKeys: z.array(z.string().min(1))
})

export type RoleFormValues = z.infer<typeof roleFormSchema>