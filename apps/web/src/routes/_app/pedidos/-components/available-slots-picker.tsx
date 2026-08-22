import { useState } from 'react'
import { useMutation } from '@tanstack/react-query'
import { Sparkles } from 'lucide-react'
import { toast } from 'sonner'
import { Button } from '@/shared/components/button'
import { ApiError } from '@/core/http/api-client'
import { findAvailableSlots } from '../-services/scheduling.service'
import type { AvailableSlot } from '../-services/scheduling.service'

export interface AvailableSlotsPickerProps {
  calendarId: string
  /** Instante (ISO) que define o dia a pesquisar. */
  dayIso: string
  durationMinutes: number
  onPick: (startIso: string, endIso: string) => void
}

function businessRange(dayIso: string): { from: string; to: string } | null {
  const date = new Date(dayIso)
  if (Number.isNaN(date.getTime())) return null
  const from = new Date(date)
  from.setHours(8, 0, 0, 0)
  const to = new Date(date)
  to.setHours(20, 0, 0, 0)
  return { from: from.toISOString(), to: to.toISOString() }
}

export function AvailableSlotsPicker({ calendarId, dayIso, durationMinutes, onPick }: AvailableSlotsPickerProps) {
  const [slots, setSlots] = useState<AvailableSlot[] | null>(null)
  const [loading, setLoading] = useState(false)

  const mutation = useMutation({
    mutationFn: async () => {
      const range = businessRange(dayIso)
      if (!range) throw new Error('Indique uma data válida.')
      const { data } = await findAvailableSlots({
        calendarId,
        from: range.from,
        to: range.to,
        durationMinutes,
        stepMinutes: 15
      })
      return data.slots
    },
    onSuccess: (result) => setSlots(result),
    onError: (error) =>
      toast.error(error instanceof ApiError ? error.message : 'Não foi possível obter horários.')
  })

  const handleFind = () => {
    setLoading(true)
    mutation.mutateAsync().finally(() => setLoading(false))
  }

  return (
    <div className="flex flex-col gap-2 rounded-lg border border-dashed border-border p-3">
      <Button type="button" variant="outline" size="sm" className="self-start" loading={loading} onClick={handleFind}>
        <Sparkles className="size-4" aria-hidden />
        Sugerir horários livres
      </Button>

      {slots && slots.length === 0 && (
        <p className="text-sm text-muted-foreground">Sem horários livres neste dia.</p>
      )}

      {slots && slots.length > 0 && (
        <div className="flex flex-wrap gap-1.5">
          {slots.slice(0, 12).map((slot) => (
            <button
              key={slot.from}
              type="button"
              className="rounded-md border border-border px-2 py-1 text-xs transition-colors hover:bg-muted"
              onClick={() => {
                const end = new Date(new Date(slot.from).getTime() + durationMinutes * 60_000).toISOString()
                onPick(slot.from, end)
              }}
            >
              {new Date(slot.from).toLocaleTimeString('pt-PT', { hour: '2-digit', minute: '2-digit' })}
              {' – '}
              {new Date(slot.until).toLocaleTimeString('pt-PT', { hour: '2-digit', minute: '2-digit' })}
            </button>
          ))}
        </div>
      )}
    </div>
  )
}
