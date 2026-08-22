import { AlertCircle, CheckCircle2, Info, TriangleAlert } from 'lucide-react'
import { cn } from '@/shared/utils/cn'

type AlertVariant = 'info' | 'success' | 'warning' | 'destructive'

const variantConfig: Record<AlertVariant, { icon: typeof Info; classes: string }> = {
  info: { icon: Info, classes: 'bg-info/10 text-info border-info/20' },
  success: { icon: CheckCircle2, classes: 'bg-success/10 text-success border-success/20' },
  warning: { icon: TriangleAlert, classes: 'bg-warning/10 text-warning border-warning/20' },
  destructive: { icon: AlertCircle, classes: 'bg-error/10 text-error border-error/20' }
}

export interface AlertProps extends React.HTMLAttributes<HTMLDivElement> {
  variant?: AlertVariant
  title?: string
}

export function Alert({ variant = 'info', title, className, children, ...props }: AlertProps) {
  const { icon: Icon, classes } = variantConfig[variant]
  return (
    <div
      role={variant === 'destructive' ? 'alert' : undefined}
      className={cn('flex gap-3 rounded-lg border p-4 text-body-sm', classes, className)}
      {...props}
    >
      <Icon className="mt-0.5 size-4 shrink-0" aria-hidden />
      <div className="flex flex-col gap-1">
        {title && <p className="text-title-sm font-semibold">{title}</p>}
        <div className="opacity-80">{children}</div>
      </div>
    </div>
  )
}
