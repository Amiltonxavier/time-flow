import type { EventStatus, EventType, EventPriority, MeetingRequestStatus } from '@timeflow/types'
import {
  EVENT_TYPE_LABELS,
  EVENT_TYPE_COLORS,
  EVENT_STATUS_LABELS,
  EVENT_PRIORITY_LABELS,
  MEETING_REQUEST_STATUS_LABELS,
  EVENT_STATUS_TONE,
  MEETING_REQUEST_STATUS_TONE
} from '@/shared/constants/enums'
import { Badge } from '@/shared/components/badge'
import { cn } from '@/shared/utils/cn'

export function EventTypeBadge({ type, className }: { type: EventType; className?: string }) {
  return (
    <span
      className={cn(
        'inline-flex items-center gap-1.5 rounded-pill bg-surface-card px-2.5 py-0.5 text-caption whitespace-nowrap',
        className
      )}
    >
      <span className="size-2 rounded-full" style={{ backgroundColor: EVENT_TYPE_COLORS[type] }} aria-hidden />
      {EVENT_TYPE_LABELS[type]}
    </span>
  )
}

export function EventStatusBadge({ status, className }: { status: EventStatus; className?: string }) {
  return (
    <Badge tone={EVENT_STATUS_TONE[status]} className={className}>
      {EVENT_STATUS_LABELS[status]}
    </Badge>
  )
}

export function EventPriorityBadge({
  priority,
  className
}: {
  priority: EventPriority
  className?: string
}) {
  return (
    <Badge tone={priority === 'URGENT' ? 'destructive' : priority === 'HIGH' ? 'warning' : 'muted'} className={className}>
      {EVENT_PRIORITY_LABELS[priority]}
    </Badge>
  )
}

export function MeetingRequestStatusBadge({
  status,
  className
}: {
  status: MeetingRequestStatus
  className?: string
}) {
  return (
    <Badge tone={MEETING_REQUEST_STATUS_TONE[status]} className={className}>
      {MEETING_REQUEST_STATUS_LABELS[status]}
    </Badge>
  )
}
