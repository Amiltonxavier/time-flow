import { createFileRoute } from '@tanstack/react-router'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { Link, useNavigate } from '@tanstack/react-router'
import { ArrowLeft, CalendarClock } from 'lucide-react'
import { toast } from 'sonner'
import { useResetPassword } from '../../_auth/login/-queries/mutations'
import { resetPasswordSchema, type ResetPasswordForm } from '../../_auth/login/-schema/schemas'
import { FormField } from '@/shared/components/form-field'
import { Input } from '@/shared/components/input'
import { Button } from '@/shared/components/button'

export interface ResetPasswordPageProps {
  token?: string
}

export const Route = createFileRoute('/_auth/reset-password/')({
  validateSearch: (search: Record<string, unknown>): { token?: string } => ({
    token: typeof search.token === 'string' ? search.token : undefined
  }),
  component: RouteComponent,
})

function RouteComponent() {
  const { token } = Route.useSearch()
  const navigate = useNavigate()
  const mutation = useResetPassword()

  const {
    register,
    handleSubmit,
    formState: { errors }
  } = useForm<ResetPasswordForm>({
    resolver: zodResolver(resetPasswordSchema),
    defaultValues: { token: token ?? '', newPassword: '', confirmPassword: '' }
  })

  const onSubmit = async (values: ResetPasswordForm) => {
    try {
      await mutation.mutateAsync(values)
      toast.success('Palavra-passe redefinida com sucesso. Inicie sessão.')
      navigate({ to: '/login', search: {} })
    } catch {
      // erro tratado no toast
    }
  }
  return (
    <div className="flex min-h-dvh flex-col bg-canvas">
      <header className="top-banner">
        <CalendarClock className="size-5 text-ink" aria-hidden />
        <span className="text-title-md font-semibold text-ink">
          Time<span className="text-brand-teal">Flow</span>
        </span>
      </header>
      <div className="flex flex-1 items-center justify-center p-6">
        <div className="w-full max-w-md rounded-xl border border-hairline bg-canvas p-8">
          <Link to="/login" search={{}} className="link-clay mb-6 inline-flex items-center gap-1.5 text-body-sm">
            <ArrowLeft className="size-3.5" aria-hidden />
            Voltar ao início de sessão
          </Link>
          <div className="mb-8">
            <h1 className="text-title-lg font-semibold text-ink">Redefinir palavra-passe</h1>
            <p className="mt-1 text-body-md text-muted">
              Escolha uma nova palavra-passe para a sua conta.
            </p>
          </div>

          <form onSubmit={handleSubmit(onSubmit)} className="flex flex-col gap-5" noValidate>
            <FormField name="token" label="Token" required error={errors.token?.message} hint="Recebido por e-mail (em dev, devolvido no pedido).">
              <Input autoFocus {...register('token')} />
            </FormField>
            <FormField name="newPassword" label="Nova palavra-passe" required error={errors.newPassword?.message}>
              <Input type="password" autoComplete="new-password" {...register('newPassword')} />
            </FormField>
            <FormField name="confirmPassword" label="Confirmar palavra-passe" required error={errors.confirmPassword?.message}>
              <Input type="password" autoComplete="new-password" {...register('confirmPassword')} />
            </FormField>
            <Button type="submit" loading={mutation.isPending} className="w-full">
              Redefinir palavra-passe
            </Button>
          </form>
        </div>
      </div>
    </div>
  )
}
