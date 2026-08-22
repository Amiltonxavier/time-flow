import { useState } from 'react'
import { Check, ChevronsUpDown, X } from 'lucide-react'
import { cn } from '@/shared/utils/cn'
import { Button } from './button'
import { Popover, PopoverContent, PopoverTrigger } from './popover'
import { Badge } from './badge'

export interface MultiSelectProps {
  value: string[]
  onChange: (value: string[]) => void
  options: Array<{ value: string; label: string }>
  placeholder?: string
  className?: string
}

export function MultiSelect({ value, onChange, options, placeholder = 'Selecionar…', className }: MultiSelectProps) {
  const [open, setOpen] = useState(false)
  const selected = options.filter((opt) => value.includes(opt.value))

  const toggle = (optionValue: string) => {
    onChange(
      value.includes(optionValue) ? value.filter((v) => v !== optionValue) : [...value, optionValue]
    )
  }

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <Button
          type="button"
          variant="outline"
          role="combobox"
          aria-expanded={open}
          className={cn('h-11 min-w-44 justify-between font-normal', className)}
        >
          <span className="flex flex-wrap items-center gap-1.5">
            {selected.length === 0 && <span className="text-muted">{placeholder}</span>}
            {selected.length > 0 && selected.length <= 2
              ? selected.map((opt) => <Badge key={opt.value} tone="muted">{opt.label}</Badge>)
              : selected.length > 2 && <Badge tone="muted">{selected.length} selecionados</Badge>}
          </span>
          <ChevronsUpDown className="size-4 shrink-0 text-muted" aria-hidden />
        </Button>
      </PopoverTrigger>
      <PopoverContent className="w-[var(--radix-popover-trigger-width)] p-1.5">
        <ul role="listbox" aria-multiselectable className="max-h-64 overflow-y-auto">
          {options.length === 0 && <li className="px-3 py-2 text-body-sm text-muted">Sem opções.</li>}
          {options.map((opt) => {
            const checked = value.includes(opt.value)
            return (
              <li key={opt.value}>
                <button
                  type="button"
                  role="option"
                  aria-selected={checked}
                  onClick={() => toggle(opt.value)}
                  className="flex w-full items-center justify-between gap-2 rounded-md px-3 py-2 text-body-sm hover:bg-surface-card"
                >
                  {opt.label}
                  {checked && <Check className="size-4 text-ink" aria-hidden />}
                </button>
              </li>
            )
          })}
        </ul>
        {value.length > 0 && (
          <button
            type="button"
            onClick={() => onChange([])}
            className="mt-1 flex w-full items-center justify-center gap-1 rounded-md border-t border-hairline px-3 py-2 text-caption text-muted hover:text-ink"
          >
            <X className="size-3" aria-hidden />
            Limpar filtro
          </button>
        )}
      </PopoverContent>
    </Popover>
  )
}
