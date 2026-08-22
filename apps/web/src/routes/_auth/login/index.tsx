import { createFileRoute, redirect } from '@tanstack/react-router'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { useNavigate } from '@tanstack/react-router'
import { useLogin } from './-queries/mutations'
import { loginSchema, type LoginForm } from './-schema/schemas'
import { FormField } from '@/shared/components/form-field'
import { Input } from '@/shared/components/input'
import { Button } from '@/shared/components/button'
import { Link } from '@tanstack/react-router'
import { useSession } from '@/core/auth/session'

export const Route = createFileRoute('/_auth/login/')({
  validateSearch: (search: Record<string, unknown>): { redirect?: string; reason?: string } => ({
    redirect: typeof search.redirect === 'string' ? search.redirect : undefined,
    reason: typeof search.reason === 'string' ? search.reason : undefined
  }),
  beforeLoad: () => {
    if (useSession.getState().status === 'authenticated') {
      throw redirect({ to: '/' })
    }
  },
  component: RouteComponent
}) 

export interface LoginPageProps {
  reason?: string
  redirect?: string
}

function RouteComponent({ redirect }: LoginPageProps) {
  const navigate = useNavigate()
  const login = useLogin()

  const {
    register,
    handleSubmit,
    formState: { errors }
  } = useForm<LoginForm>({
    resolver: zodResolver(loginSchema),
    defaultValues: { email: '', password: '' }
  })

  const onSubmit = async (values: LoginForm) => {
    try {
      await login.mutateAsync(values)
      navigate({ to: redirect && redirect.startsWith('/') ? (redirect as never) : '/', replace: true })
    } catch {
      // erro já tratado no toast
    }
  }

  return (
    <div className="flex min-h-dvh flex-col bg-canvas">
      <div className="flex flex-1 items-center justify-center p-6">
        <div className="w-full max-w-md rounded-xl border border-hairline bg-canvas p-8">
          <div className="mb-8">
            <h1 className="text-title-lg font-semibold text-ink">Inicie sessão</h1>
            <p className="mt-1 text-body-md text-muted">Entre na sua conta TimeFlow</p>
          </div>

          <form onSubmit={handleSubmit(onSubmit)} className="flex flex-col gap-5" noValidate>
            <FormField name="email" label="E-mail" required error={errors.email?.message}>
              <Input type="email" autoComplete="email" autoFocus placeholder="nome@exemplo.pt" {...register('email')} aria-invalid={!!errors.email} />
            </FormField>
            <FormField name="password" label="Palavra-passe" required error={errors.password?.message}>
              <Input type="password" 
              autoComplete="current-password" 
              placeholder="••••••••" {...register('password')} 
              aria-invalid={!!errors.password} 
              />
            </FormField>

            <div className="flex justify-end">
              <Link to="/recuperar-password" className="link-clay text-body-sm">
                Esqueceu a palavra-passe?
              </Link>
            </div>

            <Button type="submit" size="lg" loading={login.isPending} className="w-full">
              Iniciar sessão
            </Button>
          </form>
        </div>
      </div>
    </div>
  )
}