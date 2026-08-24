import { ChevronLeft, ChevronRight, Plus, FileDown } from 'lucide-react'
import { format } from 'date-fns'
import { pt } from 'date-fns/locale'
import type { CalendarDetail, LocationSummary } from '@/shared/types/api-types'
import { EVENT_TYPES, EVENT_STATUSES } from '@timeflow/types'
import { EVENT_TYPE_LABELS, EVENT_STATUS_LABELS } from '@/shared/constants/enums'
import { Button } from '@/shared/components/button'
import { MultiSelect } from '@/shared/components/multi-select'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/shared/components/select'
import { Tabs, TabsList, TabsTrigger } from '@/shared/components/tabs'
import { Tooltip, TooltipContent, TooltipTrigger } from '@/shared/components/tooltip'
import { formatLongDate } from '@/shared/utils/date'
import type { AgendaSearch, AgendaView } from '../-schema/schemas'

export interface AgendaToolbarProps {
  search: AgendaSearch
  onChange: (patch: Partial<AgendaSearch>) => void
  onNavigate: (direction: -1 | 1) => void
  onToday: () => void
  onCreateEvent: () => void
  onExportPdf: () => void
  dateLabel: string
  calendars: CalendarDetail[]
  locations: LocationSummary[]
  canCreateEvent?: boolean
}

const VIEW_LABELS: Record<AgendaView, string> = {
  day: 'Dia',
  week: 'Semana',
  month: 'Mês',
  list: 'Lista',
  table: 'Tabela'
}

export function AgendaToolbar({
  search,
  onChange,
  onNavigate,
  onToday,
  onCreateEvent,
  onExportPdf,
  dateLabel,
  calendars,
  locations,
  canCreateEvent = true
}: AgendaToolbarProps) {
  const selectedCalendars = search.calendars ? search.calendars.split(',') : []
  const view = search.view ?? 'week'

  return (
    <div className="flex flex-col gap-2">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-1">
          <Button variant="outline" size="icon" aria-label="Período anterior" onClick={() => onNavigate(-1)}>
            <ChevronLeft className="size-4" aria-hidden />
          </Button>
          <Button variant="outline" onClick={onToday}>Hoje</Button>
          <Button variant="outline" size="icon" aria-label="Período seguinte" onClick={() => onNavigate(1)}>
            <ChevronRight className="size-4" aria-hidden />
          </Button>
          <p className="ml-2 min-w-40 truncate text-sm font-medium capitalize">{dateLabel}</p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <Tabs value={view} onValueChange={(v) => onChange({ view: v as AgendaView })}>
            <TabsList>
              {(Object.keys(VIEW_LABELS) as AgendaView[]).map((key) => (
                <TabsTrigger key={key} value={key}>
                  {VIEW_LABELS[key]}
                </TabsTrigger>
              ))}
            </TabsList>
          </Tabs>
          <Tooltip>
            <TooltipTrigger asChild>
              <Button variant="outline" size="icon" aria-label="Exportar agenda em PDF" onClick={onExportPdf}>
                <FileDown className="size-4" aria-hidden />
              </Button>
            </TooltipTrigger>
            <TooltipContent>Exportar em PDF</TooltipContent>
          </Tooltip>
          {canCreateEvent && (
            <Button onClick={onCreateEvent}>
              <Plus className="size-4" aria-hidden />
              Novo evento
            </Button>
          )}
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-2">
        <MultiSelect
          value={selectedCalendars}
          onChange={(values) => onChange({ calendars: values.length ? values.join(',') : undefined })}
          options={calendars.map((c) => ({ value: c.id, label: c.name }))}
          placeholder="Todas as agendas"
        />
        <Select value={search.type ?? 'all'} onValueChange={(v) => onChange({ type: v === 'all' ? undefined : v })}>
          <SelectTrigger className="w-40" aria-label="Filtrar por tipo">
            <SelectValue placeholder="Todos os tipos" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">Todos os tipos</SelectItem>
            {EVENT_TYPES.map((t) => (
              <SelectItem key={t} value={t}>{EVENT_TYPE_LABELS[t]}</SelectItem>
            ))}
          </SelectContent>
        </Select>
        <Select value={search.status ?? 'all'} onValueChange={(v) => onChange({ status: v === 'all' ? undefined : v })}>
          <SelectTrigger className="w-40" aria-label="Filtrar por estado">
            <SelectValue placeholder="Todos os estados" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">Todos os estados</SelectItem>
            {EVENT_STATUSES.map((s) => (
              <SelectItem key={s} value={s}>{EVENT_STATUS_LABELS[s]}</SelectItem>
            ))}
          </SelectContent>
        </Select>
        <Select value={search.locationId ?? 'all'} onValueChange={(v) => onChange({ locationId: v === 'all' ? undefined : v })}>
          <SelectTrigger className="w-44" aria-label="Filtrar por local">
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
  )
}

export function agendaDateLabel(view: AgendaView, date: Date): string {
  if (view === 'week') {
    const monday = new Date(date)
    const dow = (monday.getDay() + 6) % 7
    monday.setDate(monday.getDate() - dow)
    const sunday = new Date(monday)
    sunday.setDate(sunday.getDate() + 6)
    if (monday.getMonth() === sunday.getMonth()) {
      return `${format(monday, 'd', { locale: pt })} – ${format(sunday, 'd \'de\' MMMM yyyy', { locale: pt })}`
    }
    return `${format(monday, 'd MMM', { locale: pt })} – ${format(sunday, 'd MMM yyyy', { locale: pt })}`
  }
  if (view === 'month') {
    return format(date, 'MMMM yyyy', { locale: pt })
  }
  return formatLongDate(date)
}