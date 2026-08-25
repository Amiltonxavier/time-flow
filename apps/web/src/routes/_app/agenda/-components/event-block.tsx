import type { CalendarEvent } from '@/shared/types/api-types'
import { EVENT_TYPE_COLORS, EVENT_STATUS_TONE } from '@/shared/constants/enums'
import { withAlpha, isLightColor } from '@/shared/utils/color'
import { eventOccupationMinutes, isBlockingType } from '../-utils'
import { cn } from '@/shared/utils/cn'
import { dateHelper } from '@/core/helpers/date-helper'

const STATUS_DOT_COLOR: Record<string, string> = {
  success: '#22c55e',
  warning: '#f59e0b',
  destructive: '#ef4444',
  info: '#3b82f6',
  muted: '#a1a1aa'
}

/** Opacidades usadas nos blocos, nomeadas em vez de sufixos hex "mágicos" (1a/55/d9). */
const ALPHA = {
  occupied: 0.1, // fundo do bloco inteiro (duração real + margens)
  busy: 0.85, // faixa que representa a duração real do evento
  busyBlocked: 0.33 // idem, para tipos de bloqueio (menos destaque)
} as const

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
  const startMin = dateHelper.minutesOfDay(new Date(event.startAt))
  const endMin = dateHelper.minutesOfDay(new Date(event.endAt))

  // Bloco inteiro: duração real + margens de preparação/atraso/fecho
  const top = dateHelper.minutesToPx(occupiedFromMin)
  const height = dateHelper.minutesToPx(occupiedUntilMin - occupiedFromMin)

  // Faixa "ocupada": só a duração real, posicionada dentro do bloco acima
  const busyOffset = dateHelper.minutesToPx(startMin - occupiedFromMin)
  const busyHeight = Math.max(dateHelper.minutesToPx(endMin - startMin), 0)

  const width = columnCount > 1 ? `${(100 / columnCount) * 0.97}%` : '100%'
  const left = columnCount > 1 ? `${(100 / columnCount) * column + 0.5}%` : '0%'

  const color = EVENT_TYPE_COLORS[event.type]
  const blocked = isBlockingType(event.type)
  const statusColor = STATUS_DOT_COLOR[EVENT_STATUS_TONE[event.status]] ?? STATUS_DOT_COLOR.muted
  const textColor = isLightColor(color) ? '#0f172a' : '#fff'

  return (
    <button
      type="button"
      onClick={(e) => {
        e.stopPropagation()
        onEventClick?.(event)
      }}
      aria-label={`${event.title} ${dateHelper.formatTime(event.startAt)}–${dateHelper.formatTime(event.endAt)}`}
      className={cn(
        'group absolute overflow-hidden rounded-md border text-left transition-colors',
        'hover:brightness-95 focus-visible:outline-2 focus-visible:outline-ring',
        className
      )}
      style={{ top, height, left, width, borderColor: color, backgroundColor: withAlpha(color, ALPHA.occupied) }}
    >
      <div className={cn('flex h-full w-full flex-col px-1.5 py-0.5', compact && 'px-1 py-0')}>
        <div
          className="w-full"
          style={{
            marginTop: busyOffset,
            height: busyHeight,
            backgroundColor: withAlpha(color, blocked ? ALPHA.busyBlocked : ALPHA.busy)
          }}
        >
          <span
            className={cn('block truncate px-0.5 font-medium', compact ? 'text-[10px] leading-4' : 'text-xs leading-5')}
            style={{ color: textColor }}
          >
            <span
              className="mr-1 inline-block size-1.5 shrink-0 rounded-full align-middle"
              style={{ backgroundColor: statusColor }}
              aria-hidden
            />
            {dateHelper.formatTime(event.startAt)} {event.title}
          </span>
        </div>
      </div>
    </button>
  )
}

export function EventBlockCompact({
  event,
  onEventClick
}: {
  event: CalendarEvent
  onEventClick?: (event: CalendarEvent) => void
}) {
  const color = EVENT_TYPE_COLORS[event.type]
  const statusColor = STATUS_DOT_COLOR[EVENT_STATUS_TONE[event.status]] ?? STATUS_DOT_COLOR.muted

  return (
    <button
      type="button"
      onClick={(e) => {
        e.stopPropagation()
        onEventClick?.(event)
      }}
      aria-label={event.title}
      className="flex w-full items-center gap-1.5 overflow-hidden rounded border px-1.5 py-0.5 text-left text-xs hover:brightness-95"
      style={{ borderColor: withAlpha(color, 0.4), backgroundColor: withAlpha(color, ALPHA.occupied) }}
    >
      <span className="size-1.5 shrink-0 rounded-full" style={{ backgroundColor: statusColor }} aria-hidden />
      <span className="truncate">
        {dateHelper.formatTime(event.startAt)} {event.title}
      </span>
    </button>
  )
}