import { createFileRoute } from '@tanstack/react-router'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { Link } from '@tanstack/react-router'
import { ArrowLeft, CalendarClock } from 'lucide-react'
import { toast } from 'sonner'
import { useForgotPassword } from '../../_auth/login/-queries/mutations'
import { forgotPasswordSchema, type ForgotPasswordForm } from '../../_auth/login/-schema/schemas'
import { FormField } from '@/shared/components/form-field'
import { Input } from '@/shared/components/input'
import { Button } from '@/shared/components/button'
import { Alert } from '@/shared/components/alert'
import { useState } from 'react'

export const Route = createFileRoute('/_auth/forgot-password/')({
  component: RouteComponent,
})

function RouteComponent() {
  const [sent, setSent] = useState(false)
  const [resetToken, setResetToken] = useState<string | null>(null)
  const mutation = useForgotPassword()

  const {
    register,
    handleSubmit,
    formState: { errors }
  } = useForm<ForgotPasswordForm>({
    resolver: zodResolver(forgotPasswordSchema),
    defaultValues: { email: '' }
  })

  const onSubmit = async (values: ForgotPasswordForm) => {
    try {
      const { data } = await mutation.mutateAsync(values.email)
      setResetToken(data.resetToken ?? null)
      setSent(true)
      toast.success('Se o e-mail existir, receberá instruções para redefinir a palavra-passe.')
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
            <h1 className="text-title-lg font-semibold text-ink">Recuperar palavra-passe</h1>
            <p className="mt-1 text-body-md text-muted">
              Indique o e-mail da sua conta e enviaremos instruções para a redefinir.
            </p>
          </div>

          {sent && (
            <Alert variant="success" className="mb-6">
              Pedido enviado. Verifique o seu e-mail.
              {resetToken && (
                <p className="mt-2 text-body-sm">
                  <span className="font-semibold">Em desenvolvimento:</span> use o token{' '}
                  <code className="break-all rounded-md bg-surface-card px-1.5 py-0.5">{resetToken}</code> na página de
                  redefinição.
                </p>
              )}
            </Alert>
          )}

          {!sent && (
            <form onSubmit={handleSubmit(onSubmit)} className="flex flex-col gap-5" noValidate>
              <FormField name="email" label="E-mail" required error={errors.email?.message}>
                <Input type="email" autoComplete="email" autoFocus {...register('email')} />
              </FormField>
              <Button type="submit" loading={mutation.isPending} className="w-full">
                Enviar instruções
              </Button>
            </form>
          )}

          {sent && resetToken && (
            <Button className="mt-4 w-full" onClick={() => setSent(false)} variant="outline">
              Reenviar para outro e-mail
            </Button>
          )}
        </div>
      </div>
    </div>
  )
}
