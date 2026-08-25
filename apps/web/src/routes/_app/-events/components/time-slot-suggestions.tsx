import { Clock, Star, Zap } from 'lucide-react'
import { cn } from '@/shared/utils/cn'
import type { EventSuggestion } from '../queries'

interface TimeSlotSuggestionsProps {
  suggestions: EventSuggestion[]
  onSelect: (suggestion: EventSuggestion) => void
}

function getScoreBadge(score: number): { label: string; variant: 'success' | 'info' | 'muted' } {
  if (score >= 80) return { label: 'Recomendado', variant: 'success' }
  if (score >= 50) return { label: 'Boa opção', variant: 'info' }
  return { label: 'Disponível', variant: 'muted' }
}

function groupByDate(suggestions: EventSuggestion[]): Map<string, EventSuggestion[]> {
  const map = new Map<string, EventSuggestion[]>()
  for (const s of suggestions) {
    const existing = map.get(s.date) ?? []
    existing.push(s)
    map.set(s.date, existing)
  }
  return map
}

const VARIANT_CLASSES = {
  success: 'bg-success/10 text-success border-success/20',
  info: 'bg-primary/10 text-primary border-primary/20',
  muted: 'bg-surface-soft text-muted-foreground border-hairline'
}

export function TimeSlotSuggestions({ suggestions, onSelect }: TimeSlotSuggestionsProps) {
  if (suggestions.length === 0) return null

  const grouped = groupByDate(suggestions)

  return (
    <div className="flex flex-col gap-3 rounded-lg border border-hairline bg-surface p-4">
      <div className="flex items-center gap-2 text-sm font-medium">
        <Zap className="size-4 text-primary" aria-hidden />
        Melhores horários para este evento
      </div>
      <p className="text-xs text-muted-foreground">
        Sugestões baseadas na sua disponibilidade e histórico de agendamento.
      </p>

      <div className="flex flex-col gap-3">
        {Array.from(grouped.entries()).map(([date, slots]) => {
          const first = slots[0]
          if (!first) return null
          return (
            <div key={date} className="flex flex-col gap-1.5">
              <p className="text-xs font-semibold uppercase text-muted-foreground">
                {first.dayOfWeek}, {formatDisplayDate(date)}
              </p>
              <div className="flex flex-wrap gap-2">
                {slots.map((slot) => {
                  const badge = getScoreBadge(slot.score)
                  return (
                    <button
                      key={`${slot.date}-${slot.startTime}`}
                      type="button"
                      onClick={() => onSelect(slot)}
                      className={cn(
                        'flex items-center gap-2 rounded-md border px-3 py-1.5 text-left text-xs transition-colors',
                        'hover:border-primary/50 hover:bg-primary/5'
                      )}
                    >
                      <Clock className="size-3 shrink-0" aria-hidden />
                      <span className="font-medium">
                        {slot.startTime} — {slot.endTime}
                      </span>
                      <span className={cn('inline-flex items-center gap-1 rounded-full border px-1.5 py-0.5 text-[10px] font-medium', VARIANT_CLASSES[badge.variant])}>
                        <Star className="size-2.5" aria-hidden />
                        {badge.label}
                      </span>
                    </button>
                  )
                })}
              </div>
            </div>
          )
        })}
      </div>
    </div>
  )
}

function formatDisplayDate(dateStr: string): string {
  const parts = dateStr.split('-')
  const y = parseInt(parts[0]!, 10)
  const m = parseInt(parts[1]!, 10)
  const d = parseInt(parts[2]!, 10)
  const date = new Date(y, m - 1, d)
  return date.toLocaleDateString('pt-PT', { day: 'numeric', month: 'long' })
}
