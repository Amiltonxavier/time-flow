import { createFileRoute } from '@tanstack/react-router'
import { useState } from 'react'
import { Plus, Check, RotateCcw, CalendarClock } from 'lucide-react'
import { usePageTitle } from '@/app/page-title'
import { PageHeader } from '@/shared/components/page-header'
import { Button } from '@/shared/components/button'
import { Badge } from '@/shared/components/badge'
import { Tabs, TabsList, TabsTrigger } from '@/shared/components/tabs'
import { EmptyState } from '@/shared/components/empty-state'
import { ErrorState } from '@/shared/components/error-state'
import { PageSkeleton } from '@/shared/components/skeleton'
import { useCalendars } from '@/routes/_app/calendarios/-queries/queries'
import { formatDate, formatTime } from '@/shared/utils/date'
import { MEETING_REQUEST_STATUS_LABELS } from '@/shared/constants/enums'
import type { MeetingRequest } from '@/shared/types/api-types'
import {
  useMeetingRequests,
  useApproveMeetingRequest
} from './-queries/queries'
import { useSelected } from '@/core/hooks/use-selected'
import { ACTION_TYPES, type ActionType } from '@/shared/constants/actions'
import { CreateMeetingRequest } from './-components/create'
import DeclineMeetingRequest from './-components/decline'
import RescheduleMeetingRequest from './-components/reschedule'
import CancelMeetingRequest from './-components/cancel'

export const Route = createFileRoute('/_app/pedidos/')({
  component: RouteComponent
})

type Tab = 'PENDING' | 'ALL'

export function RouteComponent() {
  usePageTitle('Pedidos de reunião')
  const [tab, setTab] = useState<Tab>('PENDING')
  const { data: requests, isPending, isError, refetch } = useMeetingRequests({ status: tab === 'ALL' ? undefined : tab })
  const calendarsQuery = useCalendars()
  const calendars = calendarsQuery.data ?? []

  const { clearSelection, isSelected, onSelect, selectedAction, selectedItem } = useSelected<MeetingRequest, ActionType>()

  const approveMutation = useApproveMeetingRequest()

  const [creating, setCreating] = useState(false)

  if (isPending) return <PageSkeleton />
  if (isError) return <ErrorState onRetry={() => refetch()} />

  return (
    <>
      <div className="flex flex-col gap-4 p-4">
        <PageHeader
          title="Pedidos de reunião"
          description="Propostas de reunião enviadas e recebidas."
          actions={
            <Button onClick={() => setCreating(true)}>
              <Plus className="size-4" aria-hidden />
              Novo pedido
            </Button>
          }
        />

        <Tabs value={tab} onValueChange={(value) => setTab(value as Tab)}>
          <TabsList>
            <TabsTrigger value="PENDING">Pendentes</TabsTrigger>
            <TabsTrigger value="ALL">Todos</TabsTrigger>
          </TabsList>
        </Tabs>

        {requests && requests.length === 0 ? (
          <EmptyState
            title="Sem pedidos"
            description="Não existem pedidos de reunião nesta lista."
            action={
              <Button onClick={() => setCreating(true)}>
                <Plus className="size-4" aria-hidden />
                Criar pedido
              </Button>
            }
          />
        ) : (
          <div className="flex flex-col gap-3">
            {(requests ?? []).map((request) => (
              <div key={request.id} className="flex flex-col gap-3 rounded-lg border border-border bg-background p-4">
                <div className="flex flex-wrap items-start justify-between gap-2">
                  <div className="min-w-0">
                    <p className="font-medium">{request.title}</p>
                    <p className="text-sm text-muted-foreground">
                      {request.calendar?.name ?? 'Agenda'}
                    </p>
                  </div>
                  <Badge tone={request.status === 'PENDING' ? 'warning' : request.status === 'APPROVED' ? 'success' : request.status === 'DECLINED' ? 'destructive' : 'muted'}>
                    {MEETING_REQUEST_STATUS_LABELS[request.status] ?? request.status}
                  </Badge>
                </div>
                <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-sm text-muted-foreground">
                  <span className="inline-flex items-center gap-1.5">
                    <CalendarClock className="size-4" aria-hidden />
                    {formatDate(request.requestedStartAt)} {formatTime(request.requestedStartAt)} – {formatTime(request.requestedEndAt)}
                  </span>
                  {request.requester && <span>por {request.requester.name}</span>}
                </div>
                {request.description && <p className="text-sm text-muted-foreground">{request.description}</p>}
                {request.status === 'PENDING' && (
                  <div className="flex flex-wrap gap-2">
                    <Button size="sm" onClick={() => void approveMutation.mutateAsync(request.id)} loading={approveMutation.isPending}>
                      <Check className="size-4" aria-hidden />
                      Aprovar
                    </Button>
                    <Button size="sm" variant="outline" onClick={() => onSelect(request, ACTION_TYPES.UPDATE)}>
                      <RotateCcw className="size-4" aria-hidden />
                      Propor novo horário
                    </Button>
                    <Button size="sm" variant="outline" onClick={() => onSelect(request, ACTION_TYPES.DECLINE)}>
                      Recusar
                    </Button>
                    <Button size="sm" variant="ghost" onClick={() => onSelect(request, ACTION_TYPES.DELETE)}>
                      Cancelar
                    </Button>
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </div>

      {ACTION_TYPES.UPDATE === selectedAction && isSelected && selectedItem && (
        <RescheduleMeetingRequest onOpenChange={clearSelection} open={isSelected} selected={selectedItem} />
      )}

      {ACTION_TYPES.DECLINE === selectedAction && isSelected && selectedItem && (
        <DeclineMeetingRequest onOpenChange={clearSelection} open={isSelected} selected={selectedItem} />
      )}

      {ACTION_TYPES.DELETE === selectedAction && isSelected && selectedItem && (
        <CancelMeetingRequest onOpenChange={clearSelection} open={isSelected} selected={selectedItem} />
      )}

      {creating && <CreateMeetingRequest open={creating} onOpenChange={() => setCreating(false)} calendars={calendars} />}
    </>
  )
}
