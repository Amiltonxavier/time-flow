import { CalendarDays, CircleDot, MapPin, Tag, SlidersHorizontal, X } from 'lucide-react'
import { EVENT_TYPES, EVENT_STATUSES } from '@timeflow/types'
import { EVENT_TYPE_LABELS, EVENT_STATUS_LABELS } from '@/shared/constants/enums'
import type { CalendarDetail, LocationSummary } from '@/shared/types/api-types'
import { Button } from '@/shared/components/button'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/shared/components/select'
import { Popover, PopoverContent, PopoverTrigger } from '@/shared/components/popover'
import { FilterPill } from './filter-pill'
import type { AgendaSearch } from '../-schema/schemas'

export interface FilterBarProps {
  search: AgendaSearch
  onChange: (patch: Partial<AgendaSearch>) => void
  calendars: CalendarDetail[]
  locations: LocationSummary[]
}

export function FilterBar({ search, onChange, calendars, locations }: FilterBarProps) {
  const selectedCalendars = search.calendars ? search.calendars.split(',') : []
  const calendarCount = selectedCalendars.length
  const type = search.type ?? ''
  const status = search.status ?? ''
  const locationId = search.locationId ?? ''

  const activeCount = (calendarCount > 0 ? 1 : 0) + (type ? 1 : 0) + (status ? 1 : 0) + (locationId ? 1 : 0)

  const calendarLabel = calendarCount === 0
    ? 'Agendas'
    : calendarCount === 1
      ? (calendars.find((c) => c.id === selectedCalendars[0])?.name ?? '1 agenda')
      : `${calendarCount} agendas`

  const typeLabel = type ? (EVENT_TYPE_LABELS[type as keyof typeof EVENT_TYPE_LABELS] ?? type) : 'Tipo'
  const statusLabel = status ? (EVENT_STATUS_LABELS[status as keyof typeof EVENT_STATUS_LABELS] ?? status) : 'Estado'
  const locationLabel = locationId
    ? (locations.find((l) => l.id === locationId)?.name ?? 'Local')
    : 'Local'

  const clearAll = () => {
    onChange({ calendars: undefined, type: undefined, status: undefined, locationId: undefined })
  }

  const pills = (
    <>
      <FilterPill
        icon={<CalendarDays className="size-3.5 shrink-0" aria-hidden />}
        label="Agendas"
        value={calendarCount > 0 ? calendarCount.toString() : ''}
        displayValue={calendarLabel}
        options={calendars.map((c) => ({ value: c.id, label: c.name }))}
        ariaLabel="Filtrar por agenda"
        onChange={(v) => {
          const current = search.calendars ? search.calendars.split(',') : []
          const next = current.includes(v) ? current.filter((id) => id !== v) : [...current, v]
          onChange({ calendars: next.length ? next.join(',') : undefined })
        }}
        onClear={() => onChange({ calendars: undefined })}
      />
      <FilterPill
        icon={<Tag className="size-3.5 shrink-0" aria-hidden />}
        label="Tipo"
        value={type}
        displayValue={typeLabel}
        options={[{ value: 'all', label: 'Todos os tipos' }, ...EVENT_TYPES.map((t) => ({ value: t, label: EVENT_TYPE_LABELS[t] }))]}
        ariaLabel="Filtrar por tipo"
        onChange={(v) => onChange({ type: v === 'all' ? undefined : v })}
        onClear={() => onChange({ type: undefined })}
      />
      <FilterPill
        icon={<CircleDot className="size-3.5 shrink-0" aria-hidden />}
        label="Estado"
        value={status}
        displayValue={statusLabel}
        options={[{ value: 'all', label: 'Todos os estados' }, ...EVENT_STATUSES.map((s) => ({ value: s, label: EVENT_STATUS_LABELS[s] }))]}
        ariaLabel="Filtrar por estado"
        onChange={(v) => onChange({ status: v === 'all' ? undefined : v })}
        onClear={() => onChange({ status: undefined })}
      />
      <FilterPill
        icon={<MapPin className="size-3.5 shrink-0" aria-hidden />}
        label="Local"
        value={locationId}
        displayValue={locationLabel}
        options={[{ value: 'all', label: 'Todos os locais' }, ...locations.map((l) => ({ value: l.id, label: l.name }))]}
        ariaLabel="Filtrar por local"
        onChange={(v) => onChange({ locationId: v === 'all' ? undefined : v })}
        onClear={() => onChange({ locationId: undefined })}
      />
    </>
  )

  return (
    <div className="flex flex-wrap items-center gap-2">
      {/* Desktop: pills inline */}
      <div className="hidden items-center gap-2 md:flex">
        {pills}
        {activeCount > 0 && (
          <button
            type="button"
            onClick={clearAll}
            className="ml-1 text-xs text-muted-foreground hover:text-ink transition-colors"
          >
            Limpar filtros
          </button>
        )}
      </div>

      {/* Mobile: collapsed popover */}
      <div className="flex items-center gap-2 md:hidden">
        <Popover>
          <PopoverTrigger asChild>
            <Button variant="outline" size="sm" className="h-8 gap-1.5 text-xs">
              <SlidersHorizontal className="size-3.5" aria-hidden />
              Filtros{activeCount > 0 ? ` (${activeCount})` : ''}
              {activeCount > 0 && (
                <span className="flex size-4 items-center justify-center rounded-full bg-primary text-[10px] font-semibold text-primary-foreground">
                  {activeCount}
                </span>
              )}
            </Button>
          </PopoverTrigger>
          <PopoverContent className="w-72" align="start">
            <div className="flex flex-col gap-3">
              <div className="flex items-center justify-between">
                <span className="text-sm font-medium text-ink">Filtros</span>
                {activeCount > 0 && (
                  <button
                    type="button"
                    onClick={clearAll}
                    className="text-xs text-muted-foreground hover:text-ink transition-colors"
                  >
                    Limpar tudo
                  </button>
                )}
              </div>
              <div className="flex flex-col gap-2">
                <div className="flex flex-col gap-1">
                  <label className="text-xs font-medium text-muted-foreground">Agenda</label>
                  <div className="flex flex-wrap gap-1">
                    {calendars.map((c) => {
                      const selected = selectedCalendars.includes(c.id)
                      return (
                        <button
                          key={c.id}
                          type="button"
                          onClick={() => {
                            const next = selected
                              ? selectedCalendars.filter((id) => id !== c.id)
                              : [...selectedCalendars, c.id]
                            onChange({ calendars: next.length ? next.join(',') : undefined })
                          }}
                          className={`inline-flex h-7 items-center gap-1 rounded-full border px-2 text-xs transition-colors ${
                            selected
                              ? 'border-primary bg-primary/10 text-ink'
                              : 'border-border text-muted-foreground hover:border-border/80'
                          }`}
                        >
                          {selected && <X className="size-3" aria-hidden />}
                          {c.name}
                        </button>
                      )
                    })}
                  </div>
                </div>
                <div className="flex flex-col gap-1">
                  <label className="text-xs font-medium text-muted-foreground">Tipo</label>
                  <Select value={search.type ?? 'all'} onValueChange={(v) => onChange({ type: v === 'all' ? undefined : v })}>
                    <SelectTrigger className="h-8 text-xs" aria-label="Filtrar por tipo">
                      <SelectValue placeholder="Todos os tipos" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">Todos os tipos</SelectItem>
                      {EVENT_TYPES.map((t) => (
                        <SelectItem key={t} value={t}>{EVENT_TYPE_LABELS[t]}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div className="flex flex-col gap-1">
                  <label className="text-xs font-medium text-muted-foreground">Estado</label>
                  <Select value={search.status ?? 'all'} onValueChange={(v) => onChange({ status: v === 'all' ? undefined : v })}>
                    <SelectTrigger className="h-8 text-xs" aria-label="Filtrar por estado">
                      <SelectValue placeholder="Todos os estados" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">Todos os estados</SelectItem>
                      {EVENT_STATUSES.map((s) => (
                        <SelectItem key={s} value={s}>{EVENT_STATUS_LABELS[s]}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div className="flex flex-col gap-1">
                  <label className="text-xs font-medium text-muted-foreground">Local</label>
                  <Select value={search.locationId ?? 'all'} onValueChange={(v) => onChange({ locationId: v === 'all' ? undefined : v })}>
                    <SelectTrigger className="h-8 text-xs" aria-label="Filtrar por local">
                      <SelectValue placeholder="Todos os locais" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">Todos os locais</SelectItem>
                      {locations.map((l) => (
                        <SelectItem key={l.id} value={l.id}>{l.name}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              </div>
            </div>
          </PopoverContent>
        </Popover>
      </div>
    </div>
  )
}
