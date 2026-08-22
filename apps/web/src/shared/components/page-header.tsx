import { cn } from '@/shared/utils/cn'

export interface PageHeaderProps {
  title: string
  description?: string
  actions?: React.ReactNode
  className?: string
}

export function PageHeader({ title, description, actions, className }: PageHeaderProps) {
  return (
    <div className={cn('flex flex-wrap items-end justify-between gap-4 pb-6 border-b border-hairline', className)}>
      <div className="min-w-0">
        <h1 className="text-display-sm font-medium tracking-tight text-ink">{title}</h1>
        {description && <p className="mt-1 text-body-md text-muted">{description}</p>}
      </div>
      {actions && <div className="flex flex-wrap items-center gap-3">{actions}</div>}
    </div>
  )
}
