import { cn } from '@/shared/utils/cn'

export interface AvatarProps extends React.HTMLAttributes<HTMLDivElement> {
  name: string
}

function initials(name: string): string {
  return name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() ?? '')
    .join('')
}

export function Avatar({ name, className, ...props }: AvatarProps) {
  return (
    <div
      className={cn(
        'flex size-8 shrink-0 items-center justify-center rounded-full bg-brand-teal text-xs font-semibold text-on-dark',
        className
      )}
      aria-hidden
      {...props}
    >
      {initials(name) || '?'}
    </div>
  )
}
