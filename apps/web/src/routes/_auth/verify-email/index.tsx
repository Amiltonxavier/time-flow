import { createFileRoute } from '@tanstack/react-router'
import { useEffect, useState } from 'react'
import { useNavigate, useSearch } from '@tanstack/react-router'
import { CheckCircle2, XCircle } from 'lucide-react'
import { useVerifyEmail } from '../../_auth/login/-queries/mutations'
import { Button } from '@/shared/components/button'
import { Spinner } from '@/shared/components/skeleton'



export const Route = createFileRoute('/_auth/verify-email/')({
  validateSearch: (search: Record<string, unknown>): { token?: string } => ({
    token: typeof search.token === 'string' ? search.token : undefined
  }),
  component: RouteComponent,
})

function RouteComponent() {
  const navigate = useNavigate()
  const search = useSearch({ strict: false }) as { token?: string }
  const verify = useVerifyEmail()
  const [status, setStatus] = useState<'idle' | 'pending' | 'success' | 'error'>('idle')

  useEffect(() => {
    const token = search.token
    if (!token) {
      setStatus('error')
      return
    }
    setStatus('pending')
    verify.mutateAsync(token).then(
      () => setStatus('success'),
      () => setStatus('error')
    )
  }, [])

  return (
    <div className="flex min-h-dvh flex-col bg-canvas">
      <div className="flex flex-1 items-center justify-center p-6">
        <div className="w-full max-w-md rounded-xl border border-hairline bg-canvas p-8 text-center">
          {status === 'pending' && (
            <div className="flex flex-col items-center gap-4" role="status">
              <Spinner className="size-8" />
              <p className="text-body-md text-muted">A verificar o seu e-mail…</p>
            </div>
          )}

          {status === 'success' && (
            <div className="flex flex-col items-center gap-4">
              <CheckCircle2 className="size-10 text-success" aria-hidden />
              <h1 className="text-title-lg font-semibold text-ink">E-mail verificado</h1>
              <p className="text-body-md text-muted">A sua conta está pronta a usar.</p>
              <Button onClick={() => void navigate({ to: '/', replace: true })}>Ir para a aplicação</Button>
            </div>
          )}

          {(status === 'error' || status === 'idle') && (
            <div className="flex flex-col items-center gap-4">
              <XCircle className="size-10 text-destructive" aria-hidden />
              <h1 className="text-title-lg font-semibold text-ink">Verificação inválida</h1>
              <p className="text-body-md text-muted">
                O link é inválido ou expirou. Solicite um novo e-mail de verificação.
              </p>
              <Button variant="outline" onClick={() => void navigate({ to: '/login' })}>
                Voltar ao início de sessão
              </Button>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
