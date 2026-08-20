import { z } from 'zod'
import {
  forgotPasswordBodySchema,
  loginBodySchema,
  refreshBodySchema,
  registerBodySchema,
  resetPasswordBodySchema,
  verifyEmailBodySchema
} from '@timeflow/validation'

export {
  forgotPasswordBodySchema,
  loginBodySchema,
  refreshBodySchema,
  registerBodySchema,
  resetPasswordBodySchema,
  verifyEmailBodySchema
}

export const changePasswordBodySchema = z.object({
  currentPassword: z.string().min(1, 'Palavra-passe atual obrigatória'),
  newPassword: z.string().min(8, 'A nova palavra-passe deve ter pelo menos 8 caracteres').max(128)
})