import { jsPDF } from 'jspdf'
import autoTable from 'jspdf-autotable'
import type { CalendarEvent } from '@/shared/types/api-types'
import { formatDate, formatTime, formatLongDate } from '@/shared/utils/date'
import { EVENT_TYPE_LABELS, EVENT_STATUS_LABELS, EVENT_PRIORITY_LABELS } from '@/shared/constants/enums'
import { pdfFooter, pdfHeader } from '@/shared/exports/pdf-default-layout'
import { MARGIN } from '@/shared/exports/pdf-default-layout'


export function exportEventPdf(event: CalendarEvent): void {
  const doc = new jsPDF({ unit: 'mm', format: 'a4' })
  pdfHeader(doc, event.title, formatLongDate(new Date(event.startAt)))
  const body = [
    ['Horário', `${formatTime(event.startAt)} – ${formatTime(event.endAt)}`],
    ['Data', formatDate(event.startAt)],
    ['Tipo', EVENT_TYPE_LABELS[event.type] ?? event.type],
    ['Estado', EVENT_STATUS_LABELS[event.status] ?? event.status],
    ['Prioridade', EVENT_PRIORITY_LABELS[event.priority] ?? event.priority],
    ['Agenda', event.calendar?.name ?? '—'],
    ['Local', event.location?.name ?? '—'],
    ['Privado', event.isPrivate ? 'Sim' : 'Não'],
    ['Permite sobreposição', event.allowsOverlap ? 'Sim' : 'Não'],
    ['Margem de preparação', `${event.preparationMargin} min`],
    ['Margem de fecho', `${event.closingMargin} min`],
    ['Margem de atraso', `${event.delayMargin} min`]
  ]
  if (event.description) body.push(['Descrição', event.description])
  autoTable(doc, {
    startY: 30,
    body,
    styles: { fontSize: 9 },
    columnStyles: { 0: { fontStyle: 'bold', cellWidth: 50 } },
    margin: { left: 14, right: 14 }
  })
  pdfFooter(doc)
  doc.save(`evento-${event.title.replace(/\s+/g, '-').toLowerCase()}.pdf`)
}


function eventRows(events: CalendarEvent[]): string[][] {
  return events.map((event) => [
    formatDate(event.startAt),
    `${formatTime(event.startAt)} – ${formatTime(event.endAt)}`,
    event.title,
    EVENT_TYPE_LABELS[event.type] ?? event.type,
    EVENT_STATUS_LABELS[event.status] ?? event.status,
    event.calendar?.name ?? '—',
    event.location?.name ?? '—'
  ])
}

export function exportEventsPdf(
  title: string,
  events: CalendarEvent[],
  options?: { subtitle?: string; columns?: string[] }
): void {
  const doc = new jsPDF({ unit: 'mm', format: 'a4' })
  pdfHeader(doc, title, options?.subtitle ?? `Gerado a ${formatDate(new Date())}`)
  autoTable(doc, {
    startY: 32,
    head: [options?.columns ?? ['Data', 'Hora', 'Título', 'Tipo', 'Estado', 'Agenda', 'Local']],
    body: eventRows(events),
    styles: { fontSize: 8 },
    headStyles: { fillColor: [37, 99, 235] },
    margin: { left: MARGIN, right: MARGIN }
  })
  pdfFooter(doc)
  doc.save(`${title.replace(/\s+/g, '-').toLowerCase()}.pdf`)
}

export function exportDayPdf(date: Date, events: CalendarEvent[]): void {
  const sorted = [...events].sort(
    (a, b) => new Date(a.startAt).getTime() - new Date(b.startAt).getTime()
  )
  exportEventsPdf(`Agenda ${formatLongDate(date)}`, sorted)
}

export function formatPdfListContext(events: CalendarEvent[]): { title: string; events: CalendarEvent[] } {
  return { title: 'Agenda', events }
}

