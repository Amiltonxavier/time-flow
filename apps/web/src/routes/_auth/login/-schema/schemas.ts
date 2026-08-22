import { z } from 'zod'

export const loginSchema = z.object({
  email: z.string().email('E-mail inválido'),
  password: z.string().min(1, 'Palavra-passe obrigatória')
})

export type LoginForm = z.infer<typeof loginSchema>

export const forgotPasswordSchema = z.object({
  email: z.string().email('E-mail inválido')
})

export type ForgotPasswordForm = z.infer<typeof forgotPasswordSchema>

export const resetPasswordSchema = z
  .object({
    token: z.string().min(1, 'Token obrigatório'),
    newPassword: z.string().min(8, 'A palavra-passe deve ter pelo menos 8 caracteres'),
    confirmPassword: z.string().min(1, 'Confirme a palavra-passe')
  })
  .refine((data) => data.newPassword === data.confirmPassword, {
    message: 'As palavras-passe não coincidem',
    path: ['confirmPassword']
  })

export type ResetPasswordForm = z.infer<typeof resetPasswordSchema>