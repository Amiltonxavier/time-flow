import type { ReactNode } from 'react'
import { X } from 'lucide-react'
import { cn } from '@/shared/utils/cn'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/shared/components/select'

export interface FilterPillProps {
  icon: ReactNode
  label: string
  value: string
  displayValue: string
  options: Array<{ value: string; label: string }>
  ariaLabel: string
  onChange: (value: string) => void
  onClear: () => void
}

export function FilterPill({ icon, label, value, displayValue, options, ariaLabel, onChange, onClear }: FilterPillProps) {
  const isActive = value !== '' && value !== 'all'

  return (
    <div
      className={cn(
        'inline-flex h-8 items-center gap-1.5 rounded-full border px-2.5 text-xs transition-colors',
        isActive
          ? 'border-primary bg-primary/10 text-ink'
          : 'border-border bg-background text-muted-foreground hover:border-border/80'
      )}
    >
      {icon}
      <span className="max-w-[100px] truncate font-medium">
        {isActive ? displayValue : label}
      </span>
      {isActive ? (
        <button
          type="button"
          onClick={onClear}
          className="ml-0.5 flex size-4 shrink-0 items-center justify-center rounded-full bg-primary/20 text-primary hover:bg-primary/30 transition-colors"
          aria-label={`Limpar filtro ${label}`}
        >
          <X className="size-3" aria-hidden />
        </button>
      ) : (
        <Select value={value} onValueChange={onChange}>
          <SelectTrigger className="h-6 w-auto min-w-0 border-0 bg-transparent p-0 text-xs shadow-none focus:ring-0 [&>svg]:hidden" aria-label={ariaLabel}>
            <SelectValue className="hidden" />
          </SelectTrigger>
          <SelectContent>
            {options.map((opt) => (
              <SelectItem key={opt.value} value={opt.value}>{opt.label}</SelectItem>
            ))}
          </SelectContent>
        </Select>
      )}
    </div>
  )
}
