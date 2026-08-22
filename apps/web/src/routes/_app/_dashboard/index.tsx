import { createFileRoute, useNavigate } from '@tanstack/react-router'
import { CalendarPlus } from 'lucide-react'
import { usePageTitle } from '@/app/page-title'
import { Button } from '@/shared/components/button'
import { PageHeader } from '@/shared/components/page-header'
import { PageSkeleton } from '@/shared/components/skeleton'
import { useUserStore } from '@/core/store/user-store'
import { useCalendars } from '@/routes/_app/calendarios/-queries/queries'
import { useEvents } from '@/routes/_app/-events/queries'
import { useMeetingRequests } from '../pedidos/-queries/queries'
import {
  dayEnd,
  dayStart,
  toIso,
} from '@/shared/utils/date'

import { UpcomingEventsCard } from './-components/upcoming-events-card'
import { PendingMeetingRequestsCard } from './-components/pending-meeting-requests-card'

export const Route = createFileRoute('/_app/_dashboard/')({
  component: DashboardPage,
})

function DashboardPage() {
  usePageTitle('Painel')

  const navigate = useNavigate()

  const user = useUserStore((state) => state.user)

  const calendarsQuery = useCalendars()

  const calendarIds =
    calendarsQuery.data?.map((calendar) => calendar.id) ?? []

  const eventsQuery = useEvents({
    from: toIso(dayStart(new Date())),
    to: toIso(dayEnd(new Date(Date.now() + 7 * 86_400_000))),
    calendarId:
      calendarIds.length === 1
        ? calendarIds[0]
        : undefined,
  })

  const requestsQuery = useMeetingRequests({
    status: 'PENDING',
  })

  const isPending =
    calendarsQuery.isPending ||
    eventsQuery.isPending ||
    requestsQuery.isPending

  if (isPending) {
    return <PageSkeleton />
  }

  const upcomingEvents = (eventsQuery.data ?? [])
    .filter(
      (event) =>
        event.status === 'CONFIRMED' ||
        event.status === 'REQUESTED',
    )
    .sort(
      (a, b) =>
        new Date(a.startAt).getTime() -
        new Date(b.startAt).getTime(),
    )
    .slice(0, 8)

  const pendingRequests = requestsQuery.data ?? []

  const firstName =
    user?.name?.split(' ')[0] ?? 'visitante'

  return (
    <div className="flex flex-col gap-8 p-8">
      <PageHeader
        title={`Bom dia, ${firstName}`}
        description="Resumo da sua agenda e dos pedidos pendentes."
        actions={
          <Button
            onClick={() =>
              navigate({
                to: '/agenda',
              })
            }
          >
            <CalendarPlus
              className="size-4"
              aria-hidden
            />
            Abrir agenda
          </Button>
        }
      />

      <div className="grid gap-6 lg:grid-cols-2">
        <UpcomingEventsCard
          events={upcomingEvents}
          onViewAgenda={() =>
            navigate({
              to: '/agenda',
            })
          }
        />

        <PendingMeetingRequestsCard
          requests={pendingRequests}
          onViewRequests={() =>
            navigate({
              to: '/pedidos',
            })
          }
        />
      </div>
    </div>
  )
}