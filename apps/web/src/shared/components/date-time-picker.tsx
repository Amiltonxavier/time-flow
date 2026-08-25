import { useId, useMemo } from 'react'
import { format } from 'date-fns'
import { cn } from '@/shared/utils/cn'
import { DatePicker } from './calendar'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from './select'

export interface DateTimeValue {
  date: Date
  time: string
}

export interface DateTimePickerProps {
  value?: Date
  onChange: (date: Date) => void
  min?: Date
  max?: Date
  disabled?: boolean
  className?: string
  minutesStep?: number
  enableTime?: boolean
}

function generateTimes(minutesStep: number): string[] {
  const times: string[] = []
  for (let h = 0; h < 24; h++) {
    for (let m = 0; m < 60; m += minutesStep) {
      times.push(`${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}`)
    }
  }
  return times
}

export function DateTimePicker({
  value,
  onChange,
  min,
  max,
  disabled,
  className,
  minutesStep = 15,
  enableTime = true
}: DateTimePickerProps) {
  const id = useId()
  const times = useMemo(() => generateTimes(minutesStep), [minutesStep])
  const current = value ?? new Date()
  const time = format(current, 'HH:mm')

  const apply = (date: Date, timeValue: string): Date => {
    const [h, m] = timeValue.split(':').map(Number)
    const next = new Date(date)
    next.setHours(h ?? 0, m ?? 0, 0, 0)
    return next
  }

  return (
    <div className={cn('flex gap-2', className)}>
      <DatePicker value={current} onChange={(d) => onChange(apply(d, time))} min={min} max={max} disabled={disabled} />
      {enableTime && (
        <Select
          value={time}
          onValueChange={(t) => onChange(apply(current, t))}
          disabled={disabled}

        >
          <SelectTrigger id={id} 
          
          
          aria-label="Hora">
            <SelectValue />
          </SelectTrigger>
          <SelectContent
            align="start"
            sideOffset={6}
            className="min-w-48 rounded-xl p-1.5">
            {times.map((t) => (
              <SelectItem key={t} value={t}>
                {t}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      )}
    </div>
  )
}