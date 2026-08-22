import { useMemo, useState } from 'react'
import { ChevronLeft, ChevronRight } from 'lucide-react'
import { format } from 'date-fns'
import { pt } from 'date-fns/locale'
import { monthGrid, dayStart, isSameDay, isSameMonth, today } from '@/shared/utils/date'
import { cn } from '@/shared/utils/cn'
import { Button } from './button'
import { Popover, PopoverContent, PopoverTrigger } from './popover'

const WEEKDAYS = ['Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sáb', 'Dom']

export interface CalendarProps {
  selected?: Date | null
  onSelect: (date: Date) => void
  min?: Date
  max?: Date
  className?: string
}

export function Calendar({ selected, onSelect, min, max, className }: CalendarProps) {
  const [anchor, setAnchor] = useState(() => (selected ? dayStart(selected) : dayStart(today())))
  const grid = useMemo(() => monthGrid(anchor), [anchor])

  const isDisabled = (day: Date): boolean => {
    if (min && day < dayStart(min)) return true
    if (max && day > dayStart(max)) return true
    return false
  }

  return (
    <div className={cn('w-72 select-none', className)}>
      <div className="flex items-center justify-between p-2">
        <Button
          variant="ghost"
          size="icon"
          aria-label="Mês anterior"
          onClick={() => setAnchor(new Date(anchor.getFullYear(), anchor.getMonth() - 1, 1))}
        >
          <ChevronLeft className="size-4" aria-hidden />
        </Button>
        <p className="text-body-md font-semibold capitalize">
          {format(anchor, 'MMMM yyyy', { locale: pt })}
        </p>
        <Button
          variant="ghost"
          size="icon"
          aria-label="Mês seguinte"
          onClick={() => setAnchor(new Date(anchor.getFullYear(), anchor.getMonth() + 1, 1))}
        >
          <ChevronRight className="size-4" aria-hidden />
        </Button>
      </div>
      <div className="grid grid-cols-7 gap-0.5 p-1">
        {WEEKDAYS.map((day) => (
          <div key={day} className="py-1.5 text-center text-caption text-muted">
            {day}
          </div>
        ))}
        {grid.map((day) => {
          const isSelected = selected ? isSameDay(day, selected) : false
          const isToday = isSameDay(day, today())
          const disabled = isDisabled(day)
          return (
            <button
              key={day.toISOString()}
              type="button"
              disabled={disabled}
              onClick={() => onSelect(day)}
              aria-pressed={isSelected}
              aria-label={format(day, 'dd/MM/yyyy')}
              className={cn(
                'flex h-9 items-center justify-center rounded-md text-body-sm',
                !isSameMonth(day, anchor) && 'text-muted-soft',
                isToday && !isSelected && 'font-semibold text-ink',
                isSelected && 'bg-ink text-on-primary font-semibold',
                !isSelected && !disabled && 'hover:bg-surface-card',
                disabled && 'cursor-not-allowed opacity-40'
              )}
            >
              {format(day, 'd')}
            </button>
          )
        })}
      </div>
    </div>
  )
}

export interface DatePickerProps {
  value: Date | null
  onChange: (date: Date) => void
  placeholder?: string
  min?: Date
  max?: Date
  disabled?: boolean
}

export function DatePicker({ value, onChange, placeholder = 'Selecionar data', min, max, disabled }: DatePickerProps) {
  const display = value ? format(value, 'dd/MM/yyyy') : placeholder
  return (
    <Popover>
      <PopoverTrigger asChild>
        <Button
          type="button"
          variant="outline"
          disabled={disabled}
          className={cn('w-full justify-start font-normal', !value && 'text-muted')}
        >
          {display}
        </Button>
      </PopoverTrigger>
      <PopoverContent align="start" className="w-auto p-1">
        <Calendar selected={value} onSelect={onChange} min={min} max={max} />
      </PopoverContent>
    </Popover>
  )
}
