import { CalendarDays, ChevronLeft, ChevronRight, Clock, MapPin, Tag, Users } from 'lucide-react'
import type { EventType } from '@timeflow/types'
import { EVENT_TYPE_LABELS, EVENT_TYPE_COLORS } from '@/shared/constants/enums'
import { formatTime, formatDate } from '@/shared/utils/date'
import { cn } from '@/shared/utils/cn'

export function EventColorDot({ type }: { type: EventType }) {
  return (
    <span className="size-2.5 shrink-0 rounded-full" style={{ backgroundColor: EVENT_TYPE_COLORS[type] }} aria-hidden />
  )
}

export function EventMeta({ type }: { type: EventType }) {
  return (
    <span className="inline-flex items-center gap-1 text-body-sm text-muted">
      <Tag className="size-3" aria-hidden />
      {EVENT_TYPE_LABELS[type]}
    </span>
  )
}

export function DetailItem({
  icon: Icon,
  label,
  value,
  className
}: {
  icon: typeof Clock
  label: string
  value?: React.ReactNode
  className?: string
}) {
  return (
    <div className={cn('flex items-start gap-3', className)} aria-label={label}>
      <Icon className="mt-0.5 size-4 shrink-0 text-muted" aria-hidden />
      <div className="min-w-0">
        <p className="text-body-sm text-muted">{label}</p>
        <div className="text-body-md">{value ?? '—'}</div>
      </div>
    </div>
  )
}

export function EventRange({ startAt, endAt }: { startAt?: string | null; endAt?: string | null }) {
  if (!startAt || !endAt) return null
  return (
    <span className="inline-flex items-center gap-1.5 whitespace-nowrap text-body-md">
      <Clock className="size-3.5 text-muted" aria-hidden />
      {formatDate(startAt)} · {formatTime(startAt)} – {formatTime(endAt)}
    </span>
  )
}

export function CalendarColorBadge({ color, name }: { color: string; name: string }) {
  return (
    <span className="inline-flex items-center gap-1.5 text-body-sm text-muted">
      <span className="size-2 rounded-full" style={{ backgroundColor: color }} aria-hidden />
      {name}
    </span>
  )
}

export { CalendarDays, ChevronLeft, ChevronRight, MapPin, Users }
