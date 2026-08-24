import { createFileRoute, redirect } from '@tanstack/react-router'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { Link, useNavigate } from '@tanstack/react-router'
import { useRegister } from '../../_auth/login/-queries/mutations'
import { useSession } from '@/core/auth/session'
import { FormField } from '@/shared/components/form-field'
import { Input } from '@/shared/components/input'
import { Button } from '@/shared/components/button'
import { registerFormSchema, type RegisterForm } from './-schema'

export const Route = createFileRoute('/_auth/register/')({
    beforeLoad: () => {
      if (useSession.getState().status === 'authenticated') {
        throw redirect({ to: '/' })
      }
    },
  component: RouteComponent,
})

function RouteComponent() {
    const navigate = useNavigate()
    const registerMutation = useRegister()
  
    const {
      register,
      handleSubmit,
      formState: { errors }
    } = useForm<RegisterForm>({
      resolver: zodResolver(registerFormSchema),
      defaultValues: { name: '', email: '', password: '', organizationName: '' }
    })
  
    const onSubmit = async (values: RegisterForm) => {
      try {
        await registerMutation.mutateAsync({
          ...values,
          organizationName: values.organizationName || undefined
        })
        navigate({ to: '/', replace: true })
      } catch {
        // erro já tratado no toast
      }
    }
  return (
      <div className="flex min-h-dvh flex-col bg-canvas">
          <div className="flex flex-1 items-center justify-center p-6">
            <div className="w-full max-w-md rounded-xl border border-hairline bg-canvas p-8">
              <div className="mb-8">
                <h1 className="text-title-lg font-semibold text-ink">Criar conta</h1>
                <p className="mt-1 text-body-md text-muted">Registe a sua organização no TimeFlow</p>
              </div>
    
              <form onSubmit={handleSubmit(onSubmit)} className="flex flex-col gap-5" noValidate>
                <FormField name="name" label="Nome" required error={errors.name?.message}>
                  <Input autoComplete="name" autoFocus placeholder="Nome completo" {...register('name')} aria-invalid={!!errors.name} />
                </FormField>
                <FormField name="email" label="E-mail" required error={errors.email?.message}>
                  <Input type="email" autoComplete="email" placeholder="nome@exemplo.pt" {...register('email')} aria-invalid={!!errors.email} />
                </FormField>
                <FormField name="password" label="Palavra-passe" required error={errors.password?.message}>
                  <Input type="password" autoComplete="new-password" placeholder="Mínimo 8 caracteres, letras e números" {...register('password')} aria-invalid={!!errors.password} />
                </FormField>
                <FormField name="organizationName" label="Organização (opcional)" error={errors.organizationName?.message}>
                  <Input placeholder="Ex.: Câmara Municipal de Lisboa" {...register('organizationName')} aria-invalid={!!errors.organizationName} />
                </FormField>
    
                <Button type="submit" loading={registerMutation.isPending}>
                  Criar conta
                </Button>
              </form>
    
              <p className="mt-6 text-center text-body-sm text-muted">
                Já tem conta?{' '}
                <Link to="/login" className="font-medium text-primary underline-offset-2 hover:underline">
                  Inicie sessão
                </Link>
              </p>
            </div>
          </div>
        </div>
  )
}
