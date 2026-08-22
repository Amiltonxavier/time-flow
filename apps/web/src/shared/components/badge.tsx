import { forwardRef } from 'react'
import { cn } from '@/shared/utils/cn'

type BadgeTone = 'default' | 'success' | 'warning' | 'destructive' | 'info' | 'muted' | 'outline' | 'pink' | 'teal' | 'lavender' | 'peach' | 'ochre'

export interface BadgeProps extends React.HTMLAttributes<HTMLSpanElement> {
  tone?: BadgeTone
}

const toneClasses: Record<BadgeTone, string> = {
  default: 'bg-ink text-on-primary',
  success: 'bg-success/15 text-success',
  warning: 'bg-warning/15 text-warning',
  destructive: 'bg-error/15 text-error',
  info: 'bg-info/15 text-info',
  muted: 'bg-surface-card text-muted',
  outline: 'bg-transparent text-ink border border-hairline',
  pink: 'bg-brand-pink/15 text-brand-pink',
  teal: 'bg-brand-teal/15 text-brand-teal',
  lavender: 'bg-brand-lavender/20 text-brand-lavender',
  peach: 'bg-brand-peach/20 text-brand-peach',
  ochre: 'bg-brand-ochre/20 text-brand-ochre',
}

export const Badge = forwardRef<HTMLSpanElement, BadgeProps>(
  ({ className, tone = 'default', ...props }, ref) => (
    <span
      ref={ref}
      className={cn(
        'inline-flex items-center gap-1 rounded-pill px-2.5 py-0.5 text-caption whitespace-nowrap',
        toneClasses[tone],
        className
      )}
      {...props}
    />
  )
)
Badge.displayName = 'Badge'
