import { useEffect, useState } from 'react'
import { useQuery } from '@tanstack/react-query'
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/shared/components/dialog'
import { Button } from '@/shared/components/button'
import { Switch } from '@/shared/components/switch'
import { calendarService } from '../../calendarios/-services/calendar.service'
import type { WorkingHoursEntry } from '../../calendarios/-types'

export interface WorkingHoursDialogProps {
  calendarId: string
  onClose: () => void
  onSave: (entries: WorkingHoursEntry[]) => Promise<unknown>
  busy?: boolean
}

const DAYS_PT = ['Segunda', 'Terça', 'Quarta', 'Quinta', 'Sexta', 'Sábado', 'Domingo']

const WORK_START = '09:00'
const WORK_END = '18:00'

function timeToMinutes(time: string): number {
  const [hours, minutes] = time.split(':').map(Number)
  return (hours ?? 0) * 60 + (minutes ?? 0)
}

function minutesToTime(minutes: number): string {
  const hours = Math.floor(minutes / 60)
  const mins = minutes % 60
  return `${String(hours).padStart(2, '0')}:${String(mins).padStart(2, '0')}`
}

interface DayState {
  enabled: boolean
  start: string
  end: string
}

function defaultDays(): DayState[] {
  return Array.from({ length: 7 }, (_, index) => ({
    enabled: index < 5,
    start: WORK_START,
    end: WORK_END
  }))
}

export function WorkingHoursDialog({ calendarId, onClose, onSave, busy = false }: WorkingHoursDialogProps) {
  const { data } = useQuery({
    queryKey: ['calendars', 'working-hours', calendarId],
    queryFn: async () => {
      const { data } = await calendarService.getWorkingHours(calendarId)
      return data.entries as WorkingHoursEntry[]
    }
  })

  const [days, setDays] = useState<DayState[]>(defaultDays())

  useEffect(() => {
    if (data && data.length > 0) {
      setDays(
        defaultDays().map((day, index) => {
          const entry = data.find((e) => e.dayOfWeek === index + 1)
          if (!entry) return { ...day, enabled: false }
          return {
            enabled: true,
            start: minutesToTime(entry.startMinutes),
            end: minutesToTime(entry.endMinutes)
          }
        })
      )
    }
  }, [data])

  const updateDay = (index: number, patch: Partial<DayState>) => {
    setDays((current) => current.map((day, i) => (i === index ? { ...day, ...patch } : day)))
  }

  const handleSave = async () => {
    const entries: WorkingHoursEntry[] = days
      .map((day, index) => ({
        dayOfWeek: index + 1,
        startMinutes: timeToMinutes(day.start),
        endMinutes: timeToMinutes(day.end)
      }))
      .filter((entry) => days[entry.dayOfWeek - 1]?.enabled)
    await onSave(entries)
  }

  return (
    <Dialog open onOpenChange={(open) => !open && onClose()}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Horário de trabalho</DialogTitle>
          <DialogDescription>Defina a disponibilidade semanal desta agenda.</DialogDescription>
        </DialogHeader>

        <div className="flex flex-col gap-2">
          {days.map((day, index) => (
            <div key={DAYS_PT[index]} className="flex items-center gap-3 rounded-lg border border-border p-2">
              <Switch
                checked={day.enabled}
                onCheckedChange={(checked) => updateDay(index, { enabled: checked === true })}
                aria-label={`Ativar ${DAYS_PT[index]}`}
              />
              <span className="w-24 text-sm font-medium">{DAYS_PT[index]}</span>
              {day.enabled ? (
                <div className="flex items-center gap-2 text-sm">
                  <input
                    type="time"
                    className="h-8 rounded-md border border-border bg-background px-2"
                    value={day.start}
                    aria-label={`Início em ${DAYS_PT[index]}`}
                    onChange={(event) => updateDay(index, { start: event.target.value })}
                  />
                  <span aria-hidden>—</span>
                  <input
                    type="time"
                    className="h-8 rounded-md border border-border bg-background px-2"
                    value={day.end}
                    aria-label={`Fim em ${DAYS_PT[index]}`}
                    onChange={(event) => updateDay(index, { end: event.target.value })}
                  />
                </div>
              ) : (
                <span className="text-sm text-muted-foreground">Fechado</span>
              )}
            </div>
          ))}
        </div>

        <div className="flex justify-end gap-2">
          <Button type="button" variant="outline" onClick={onClose}>
            Cancelar
          </Button>
          <Button type="button" loading={busy} onClick={() => void handleSave()}>
            Guardar horário
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  )
}
