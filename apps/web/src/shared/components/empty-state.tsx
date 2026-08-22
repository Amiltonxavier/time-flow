import type { LucideIcon } from 'lucide-react'
import { Inbox } from 'lucide-react'
import { cn } from '@/shared/utils/cn'

export interface EmptyStateProps {
  title: string
  description?: string
  action?: React.ReactNode
  icon?: LucideIcon
  className?: string
}

export function EmptyState({ title, description, action, icon: Icon = Inbox, className }: EmptyStateProps) {
  return (
    <div
      className={cn(
        'flex flex-col items-center justify-center gap-3 rounded-xl bg-surface-soft p-10 text-center',
        className
      )}
    >
      <Icon className="size-10 text-muted-soft" aria-hidden />
      <p className="text-title-sm font-semibold text-ink">{title}</p>
      {description && <p className="max-w-sm text-body-sm text-muted">{description}</p>}
      {action && <div className="mt-2">{action}</div>}
    </div>
  )
}
