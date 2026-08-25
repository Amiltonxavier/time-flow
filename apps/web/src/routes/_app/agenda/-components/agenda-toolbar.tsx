import { ChevronLeft, ChevronRight, Plus, FileDown } from 'lucide-react'
import { format } from 'date-fns'
import { pt } from 'date-fns/locale'
import type { CalendarDetail, LocationSummary } from '@/shared/types/api-types'
import { Button } from '@/shared/components/button'
import { Tabs, TabsList, TabsTrigger } from '@/shared/components/tabs'
import { Tooltip, TooltipContent, TooltipTrigger } from '@/shared/components/tooltip'
import { formatLongDate } from '@/shared/utils/date'
import type { AgendaSearch, AgendaView } from '../-schema/schemas'
import { FilterBar } from './filter-bar'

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
  table: 'Tabela',
  list: 'Lista'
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

      <FilterBar search={search} onChange={onChange} calendars={calendars} locations={locations} />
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