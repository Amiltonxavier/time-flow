import type { ReactNode } from 'react'
import { X } from 'lucide-react'
import { cn } from '@/shared/utils/cn'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/shared/components/select'

export interface FilterPillProps {
  icon: ReactNode
  label: string
  value: string
  displayValue: string
  options: Array<{
    value: string
    label: string
  }>
  ariaLabel: string
  onChange: (value: string) => void
  onClear: () => void
}

export function FilterPill({
  icon,
  label,
  value,
  displayValue,
  options,
  ariaLabel,
  onChange,
  onClear,
}: FilterPillProps) {
  const isActive = value !== '' && value !== 'all'

  const selectedOption = options.find((option) => option.value === value)

  return (
    <div
      className={cn(
        'group inline-flex h-9 items-center overflow-hidden rounded-full border',
        'transition-all duration-150',
        'focus-within:ring-2 focus-within:ring-primary/20',
        isActive
          ? [
            'border-primary/40',
            'bg-primary/10',
            'text-foreground',
            'hover:border-primary/60',
            'hover:bg-primary/15',
          ]
          : [
            'border-border',
            'bg-background',
            'text-muted-foreground',
            'hover:border-foreground/20',
            'hover:bg-muted/50',
          ],
      )}
    >
      <Select value={value || 'all'} onValueChange={onChange}>
        <SelectTrigger
          aria-label={ariaLabel}
          className={cn(
            'h-full w-auto min-w-0 gap-2 rounded-none border-0',
            'bg-transparent px-3 shadow-none',
            'hover:bg-transparent',
            'focus:ring-0 focus:ring-offset-0',
            'focus-visible:ring-0',
          )}
        >
          <span
            className={cn(
              'flex size-4 shrink-0 items-center justify-center',
              isActive ? 'text-primary' : 'text-muted-foreground',
            )}
          >
            {icon}
          </span>

          <span className="flex min-w-0 items-center gap-1.5 text-xs">
            <span className="font-medium whitespace-nowrap">
              {isActive ? label : label}
            </span>

            {isActive && (
              <>
                <span className="text-muted-foreground/60">:</span>

                <SelectValue
                  placeholder={displayValue}
                  className="max-w-32 truncate font-semibold text-foreground"
                >
                  {selectedOption?.label ?? displayValue}
                </SelectValue>
              </>
            )}

            {!isActive && (
              <span className="hidden text-muted-foreground/60 sm:inline">
                Filtrar
              </span>
            )}
          </span>
        </SelectTrigger>

        <SelectContent
          align="start"
          sideOffset={6}
          className="min-w-48 rounded-xl p-1.5"
        >
          {options.map((option) => {

            return (
              <SelectItem
                key={option.value}
                value={option.value}
                className={cn(
                  'cursor-pointer rounded-lg px-3 py-2 text-sm',
                  'focus:bg-muted focus:text-foreground',
                )}
              >
                <span className="flex w-full items-center justify-between gap-4">
                  <span className="truncate">{option.label}</span>
                </span>
              </SelectItem>
            )
          })}
        </SelectContent>
      </Select>

      {isActive && (
        <div className="mr-1 flex items-center border-l border-primary/20 pl-1">
          <button
            type="button"
            onClick={onClear}
            aria-label={`Limpar filtro ${label}`}
            title={`Limpar filtro ${label}`}
            className={cn(
              'flex size-7 items-center justify-center rounded-full',
              'text-muted-foreground',
              'transition-colors',
              'hover:bg-primary/15 hover:text-primary',
              'focus-visible:outline-none',
              'focus-visible:ring-2 focus-visible:ring-primary/30',
            )}
          >
            <X className="size-3.5" aria-hidden />
          </button>
        </div>
      )}
    </div>
  )
}