import { ChevronsUpDown, Check } from 'lucide-react'
import { cn } from '@/shared/utils/cn'
import { Button } from './button'
import { Popover, PopoverContent, PopoverTrigger } from './popover'
import { Input } from './input'
import { useId, useState } from 'react'

export interface ComboboxProps {
  value: string | null
  onChange: (value: string) => void
  options: Array<{ value: string; label: string }>
  placeholder?: string
  emptyLabel?: string
  className?: string
  disabled?: boolean
}

export function Combobox({
  value,
  onChange,
  options,
  placeholder = 'Selecionar…',
  emptyLabel = 'Sem resultados.',
  className,
  disabled
}: ComboboxProps) {
  const [open, setOpen] = useState(false)
  const [query, setQuery] = useState('')
  const inputId = useId()

  const filtered = query
    ? options.filter((opt) => opt.label.toLowerCase().includes(query.toLowerCase()))
    : options

  const selected = options.find((opt) => opt.value === value)

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <Button
          type="button"
          variant="outline"
          role="combobox"
          aria-expanded={open}
          aria-controls={inputId}
          disabled={disabled}
          className={cn('w-full justify-between font-normal', className)}
        >
          <span className="truncate">{selected ? selected.label : placeholder}</span>
          <ChevronsUpDown className="size-4 shrink-0 text-muted" aria-hidden />
        </Button>
      </PopoverTrigger>
      <PopoverContent className="w-[var(--radix-popover-trigger-width)] p-0">
        <Input
          id={inputId}
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Pesquisar…"
          className="rounded-b-none border-b-0"
          autoFocus
        />
        <ul role="listbox" className="max-h-60 overflow-y-auto p-1.5">
          {filtered.length === 0 && (
            <li className="px-3 py-2 text-body-sm text-muted">{emptyLabel}</li>
          )}
          {filtered.map((opt) => (
            <li
              key={opt.value}
              role="option"
              aria-selected={opt.value === value}
              onClick={() => {
                onChange(opt.value)
                setOpen(false)
                setQuery('')
              }}
              className={cn(
                'flex cursor-default select-none items-center justify-between rounded-md px-3 py-2 text-body-sm',
                'hover:bg-surface-card focus:bg-surface-card',
                opt.value === value && 'bg-surface-card'
              )}
            >
              {opt.label}
              {opt.value === value && <Check className="size-4 text-ink" aria-hidden />}
            </li>
          ))}
        </ul>
      </PopoverContent>
    </Popover>
  )
}
