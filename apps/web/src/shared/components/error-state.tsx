import { TriangleAlert } from 'lucide-react'
import { Button } from './button'
import { cn } from '@/shared/utils/cn'

export interface ErrorStateProps {
  message?: string
  onRetry?: () => void
  className?: string
}

export function ErrorState({ message = 'Não foi possível carregar os dados.', onRetry, className }: ErrorStateProps) {
  return (
    <div
      role="alert"
      className={cn(
        'flex flex-col items-center justify-center gap-3 rounded-xl bg-error/5 p-10 text-center',
        className
      )}
    >
      <TriangleAlert className="size-10 text-error" aria-hidden />
      <p className="text-title-sm font-semibold text-ink">{message}</p>
      {onRetry && (
        <Button variant="outline" size="sm" className="mt-2" onClick={onRetry}>
          Tentar novamente
        </Button>
      )}
    </div>
  )
}
