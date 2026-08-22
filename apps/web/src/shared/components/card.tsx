import { cn } from '@/shared/utils/cn'

export function Card({ className, ...props }: React.HTMLAttributes<HTMLDivElement>) {
  return (
    <div
      className={cn('rounded-lg border border-hairline bg-canvas', className)}
      {...props}
    />
  )
}

export function CardHeader({ className, ...props }: React.HTMLAttributes<HTMLDivElement>) {
  return (
    <div
      className={cn('flex flex-col gap-1 px-6 py-4 border-b border-hairline', className)}
      {...props}
    />
  )
}

export function CardTitle({ className, ...props }: React.HTMLAttributes<HTMLHeadingElement>) {
  return <h3 className={cn('text-title-sm font-semibold text-ink', className)} {...props} />
}

export function CardDescription({ className, ...props }: React.HTMLAttributes<HTMLParagraphElement>) {
  return <p className={cn('text-body-sm text-muted', className)} {...props} />
}

export function CardContent({ className, ...props }: React.HTMLAttributes<HTMLDivElement>) {
  return <div className={cn('p-6', className)} {...props} />
}

// Clay-specific colored feature card
type FeatureCardColor = 'pink' | 'teal' | 'lavender' | 'peach' | 'ochre' | 'cream'

const featureCardColors: Record<FeatureCardColor, { bg: string; text: string }> = {
  pink: { bg: 'bg-brand-pink', text: 'text-white' },
  teal: { bg: 'bg-brand-teal', text: 'text-on-dark' },
  lavender: { bg: 'bg-brand-lavender', text: 'text-ink' },
  peach: { bg: 'bg-brand-peach', text: 'text-ink' },
  ochre: { bg: 'bg-brand-ochre', text: 'text-ink' },
  cream: { bg: 'bg-surface-card', text: 'text-ink' },
}

export interface FeatureCardProps extends React.HTMLAttributes<HTMLDivElement> {
  color?: FeatureCardColor
}

export function FeatureCard({ color = 'cream', className, ...props }: FeatureCardProps) {
  const colors = featureCardColors[color]
  return (
    <div
      className={cn('rounded-xl p-xl', colors.bg, colors.text, className)}
      {...props}
    />
  )
}
