import type { CalendarEvent } from '@/shared/types/api-types'
import { EVENT_TYPE_COLORS, EVENT_STATUS_TONE } from '@/shared/constants/enums'
import { formatTime } from '@/shared/utils/date'
import { eventOccupationMinutes, isBlockingType, HOUR_PX } from '../-utils'
import { cn } from '@/shared/utils/cn'

const STATUS_DOT_COLOR: Record<string, string> = {
  success: '#22c55e',
  warning: '#f59e0b',
  destructive: '#ef4444',
  info: '#3b82f6',
  muted: '#a1a1aa'
}

export interface EventBlockProps {
  event: CalendarEvent
  column?: number
  columnCount?: number
  onEventClick?: (event: CalendarEvent) => void
  compact?: boolean
  className?: string
}

export function EventBlock({
  event,
  column = 0,
  columnCount = 1,
  onEventClick,
  compact,
  className
}: EventBlockProps) {
  const { occupiedFromMin, occupiedUntilMin } = eventOccupationMinutes(event)
  const startMin = new Date(event.startAt).getHours() * 60 + new Date(event.startAt).getMinutes()
  const endMin = new Date(event.endAt).getHours() * 60 + new Date(event.endAt).getMinutes()

  const top = occupiedFromMin * (HOUR_PX / 60)
  const height = (occupiedUntilMin - occupiedFromMin) * (HOUR_PX / 60)
  const startOffset = (startMin - occupiedFromMin) * (HOUR_PX / 60)
  const endOffset = (endMin - occupiedFromMin) * (HOUR_PX / 60)
  const width = columnCount > 1 ? `${(100 / columnCount) * 0.97}%` : '100%'
  const left = columnCount > 1 ? `${(100 / columnCount) * column + 0.5}%` : '0%'

  const color = EVENT_TYPE_COLORS[event.type]
  const blocked = isBlockingType(event.type)

  return (
    <button
      type="button"
      onClick={(e) => {
        e.stopPropagation()
        onEventClick?.(event)
      }}
      className={cn(
        'group absolute overflow-hidden rounded-md border text-left transition-colors',
        'hover:brightness-95 focus-visible:outline-2 focus-visible:outline-ring',
        className
      )}
      style={{
        top,
        height,
        left,
        width,
        borderColor: color,
        backgroundColor: `${color}1a`
      }}
      aria-label={`${event.title} ${formatTime(event.startAt)}–${formatTime(event.endAt)}`}
    >
      <div
        className={cn('flex h-full w-full flex-col px-1.5 py-0.5', compact && 'px-1 py-0')}
      >
        <div
          className="w-full"
          style={{
            marginTop: startOffset,
            height: Math.max(endOffset - startOffset, 0),
            backgroundColor: `${color}${blocked ? '55' : 'd9'}`
          }}
        >
          <span
            className={cn(
              'block truncate px-0.5 font-medium',
              compact ? 'text-[10px] leading-4' : 'text-xs leading-5'
            )}
            style={{ color: isLight(color) ? '#0f172a' : '#fff' }}
          >
            <span
              className="mr-1 inline-block size-1.5 shrink-0 rounded-full align-middle"
              style={{ backgroundColor: STATUS_DOT_COLOR[EVENT_STATUS_TONE[event.status]] ?? STATUS_DOT_COLOR.muted }}
              aria-hidden
            />
            {formatTime(event.startAt)} {event.title}
          </span>
        </div>
      </div>
    </button>
  )
}

function isLight(hex: string): boolean {
  const value = hex.replace('#', '')
  const r = parseInt(value.slice(0, 2), 16)
  const g = parseInt(value.slice(2, 4), 16)
  const b = parseInt(value.slice(4, 6), 16)
  return (r * 299 + g * 587 + b * 114) / 1000 > 150
}

export function EventBlockCompact({ event, onEventClick }: { event: CalendarEvent; onEventClick?: (e: CalendarEvent) => void }) {
  return (
    <button
      type="button"
      onClick={(e) => {
        e.stopPropagation()
        onEventClick?.(event)
      }}
      className="flex w-full items-center gap-1.5 overflow-hidden rounded border px-1.5 py-0.5 text-left text-xs hover:brightness-95"
      style={{ borderColor: `${EVENT_TYPE_COLORS[event.type]}66`, backgroundColor: `${EVENT_TYPE_COLORS[event.type]}1a` }}
      aria-label={event.title}
    >
      <span className="size-1.5 shrink-0 rounded-full" style={{ backgroundColor: STATUS_DOT_COLOR[EVENT_STATUS_TONE[event.status]] ?? STATUS_DOT_COLOR.muted }} aria-hidden />
      <span className="truncate">{formatTime(event.startAt)} {event.title}</span>
    </button>
  )
}