import { CalendarDays, CalendarCheck, ClipboardList, Clock } from 'lucide-react'

import {
  Card,
  CardContent,
} from '@/shared/components/card'

interface StatItem {
  label: string
  value: number
  icon: React.ElementType
  tone: 'teal' | 'info' | 'warning' | 'muted'
}

const TONE_CLASSES: Record<string, string> = {
  teal: 'bg-brand-teal/10 text-brand-teal',
  info: 'bg-blue-500/10 text-blue-600',
  warning: 'bg-amber-500/10 text-amber-600',
  muted: 'bg-muted/10 text-muted'
}

interface StatsRowProps {
  calendarCount: number
  eventsThisWeek: number
  pendingRequests: number
  todayCount: number
}

export function StatsRow({
  calendarCount,
  eventsThisWeek,
  pendingRequests,
  todayCount
}: StatsRowProps) {
  const stats: StatItem[] = [
    { label: 'Agendas', value: calendarCount, icon: CalendarDays, tone: 'teal' },
    { label: 'Eventos (7 dias)', value: eventsThisWeek, icon: CalendarCheck, tone: 'info' },
    { label: 'Hoje', value: todayCount, icon: Clock, tone: 'warning' },
    { label: 'Pedidos pendentes', value: pendingRequests, icon: ClipboardList, tone: 'muted' }
  ]

  return (
    <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
      {stats.map((stat) => {
        const Icon = stat.icon
        return (
          <Card key={stat.label}>
            <CardContent className="flex items-center gap-4">
              <div className={`flex size-10 shrink-0 items-center justify-center rounded-lg ${TONE_CLASSES[stat.tone]}`}>
                <Icon className="size-5" aria-hidden />
              </div>
              <div className="min-w-0">
                <p className="text-title-lg font-bold text-ink tabular-nums">
                  {stat.value}
                </p>
                <p className="text-body-sm text-muted truncate">
                  {stat.label}
                </p>
              </div>
            </CardContent>
          </Card>
        )
      })}
    </div>
  )
}
