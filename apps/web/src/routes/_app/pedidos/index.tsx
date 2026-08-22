import { createFileRoute } from '@tanstack/react-router'
import { useState } from 'react'
import { useForm, Controller } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { Plus, Check, X, RotateCcw, CalendarClock } from 'lucide-react'
import { usePageTitle } from '@/app/page-title'
import { PageHeader } from '@/shared/components/page-header'
import { Button } from '@/shared/components/button'
import { Badge } from '@/shared/components/badge'
import { Tabs, TabsList, TabsTrigger } from '@/shared/components/tabs'
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/shared/components/dialog'
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle } from '@/shared/components/alert-dialog'
import { EmptyState } from '@/shared/components/empty-state'
import { ErrorState } from '@/shared/components/error-state'
import { PageSkeleton } from '@/shared/components/skeleton'
import { FormField } from '@/shared/components/form-field'
import { Textarea } from '@/shared/components/textarea'
import { DateTimePicker } from '@/shared/components/date-time-picker'
import { useCalendars } from '@/routes/_app/calendarios/-queries/queries'
import { formatDate, formatTime } from '@/shared/utils/date'
import { MEETING_REQUEST_STATUS_LABELS } from '@/shared/constants/enums'
import type { MeetingRequest } from '@/shared/types/api-types'
import {
  useMeetingRequests,
  useApproveMeetingRequest,
  useDeclineMeetingRequest,
  useRescheduleMeetingRequest,
  useCancelMeetingRequest
} from './-queries/queries'
import { declineFormSchema, rescheduleRequestFormSchema } from './-schema/schemas'
import { MeetingRequestForm } from './-components/meeting-request-form'
import { useCreateMeetingRequest } from './-queries/queries'

export const Route = createFileRoute('/_app/pedidos/')({
  component: RouteComponent
})



type Tab = 'PENDING' | 'ALL'

export function RouteComponent() {
  usePageTitle('Pedidos de reunião')
  const [tab, setTab] = useState<Tab>('PENDING')
  const { data: requests, isPending, isError, refetch } = useMeetingRequests({ status: tab })
  const calendarsQuery = useCalendars()
  const calendars = calendarsQuery.data ?? []

  const [createOpen, setCreateOpen] = useState(false)
  const [declining, setDeclining] = useState<MeetingRequest | null>(null)
  const [rescheduling, setRescheduling] = useState<MeetingRequest | null>(null)
  const [cancelling, setCancelling] = useState<MeetingRequest | null>(null)

  const createMutation = useCreateMeetingRequest()
  const approveMutation = useApproveMeetingRequest()
  const declineMutation = useDeclineMeetingRequest()
  const rescheduleMutation = useRescheduleMeetingRequest()
  const cancelMutation = useCancelMeetingRequest()

  const DeclineDialog = () => {
    const {
      register,
      handleSubmit,
      formState: { errors }
    } = useForm({ resolver: zodResolver(declineFormSchema), defaultValues: { reason: '' } })
    return (
      <Dialog open={declining !== null} onOpenChange={(open) => !open && setDeclining(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Recusar pedido</DialogTitle>
            <DialogDescription>Indique o motivo da recusa.</DialogDescription>
          </DialogHeader>
          <form
            className="flex flex-col gap-4"
            noValidate
            onSubmit={handleSubmit((values) => {
              if (!declining) return
              void declineMutation.mutateAsync({ id: declining.id, reason: values.reason }).then(() => setDeclining(null))
            })}
          >
            <FormField name="reason" label="Motivo" required error={errors.reason?.message}>
              <Textarea placeholder="Motivo da recusa" autoFocus {...register('reason')} />
            </FormField>
            <div className="flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
              <Button type="button" variant="outline" onClick={() => setDeclining(null)}>
                Voltar
              </Button>
              <Button type="submit" variant="destructive" loading={declineMutation.isPending}>
                Recusar pedido
              </Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>
    )
  }

  const RescheduleDialog = () => {
    const {
      handleSubmit,
      control,
      formState: { errors }
    } = useForm({
      resolver: zodResolver(rescheduleRequestFormSchema),
      defaultValues: {
        requestedStartAt: new Date().toISOString(),
        requestedEndAt: new Date(Date.now() + 60 * 60_000).toISOString()
      }
    })
    return (
      <Dialog open={rescheduling !== null} onOpenChange={(open) => !open && setRescheduling(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Propor novo horário</DialogTitle>
            <DialogDescription>Proponha um novo horário para este pedido.</DialogDescription>
          </DialogHeader>
          <form
            className="flex flex-col gap-4"
            noValidate
            onSubmit={handleSubmit((values) => {
              if (!rescheduling) return
              void rescheduleMutation
                .mutateAsync({ id: rescheduling.id, payload: values })
                .then(() => setRescheduling(null))
            })}
          >
            <div className="grid gap-4 sm:grid-cols-2">
              <FormField name="requestedStartAt" label="Início proposto" required error={errors.requestedStartAt?.message}>
                <Controller
                  control={control}
                  name="requestedStartAt"
                  render={({ field }) => (
                    <DateTimePicker value={field.value ? new Date(field.value) : undefined} onChange={(date) => field.onChange(date?.toISOString() ?? '')} />
                  )}
                />
              </FormField>
              <FormField name="requestedEndAt" label="Fim proposto" required error={errors.requestedEndAt?.message}>
                <Controller
                  control={control}
                  name="requestedEndAt"
                  render={({ field }) => (
                    <DateTimePicker value={field.value ? new Date(field.value) : undefined} onChange={(date) => field.onChange(date?.toISOString() ?? '')} />
                  )}
                />
              </FormField>
            </div>
            <div className="flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
              <Button type="button" variant="outline" onClick={() => setRescheduling(null)}>
                Voltar
              </Button>
              <Button type="submit" loading={rescheduleMutation.isPending}>
                Propor novo horário
              </Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>
    )
  }

  if (isPending) return <PageSkeleton />
  if (isError) return <ErrorState onRetry={() => refetch()} />

  return (
    <div className="flex flex-col gap-4 p-4">
      <PageHeader
        title="Pedidos de reunião"
        description="Propostas de reunião enviadas e recebidas."
        actions={
          <Button onClick={() => setCreateOpen(true)}>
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
            <Button onClick={() => setCreateOpen(true)}>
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
                  <Button size="sm" variant="outline" onClick={() => setRescheduling(request)}>
                    <RotateCcw className="size-4" aria-hidden />
                    Propor novo horário
                  </Button>
                  <Button size="sm" variant="outline" onClick={() => setDeclining(request)}>
                    <X className="size-4" aria-hidden />
                    Recusar
                  </Button>
                  <Button size="sm" variant="ghost" onClick={() => setCancelling(request)}>
                    Cancelar
                  </Button>
                </div>
              )}
            </div>
          ))}
        </div>
      )}

      <Dialog open={createOpen} onOpenChange={setCreateOpen}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>Novo pedido de reunião</DialogTitle>
            <DialogDescription>Envie uma proposta de reunião para uma agenda.</DialogDescription>
          </DialogHeader>
          <MeetingRequestForm
            calendars={calendars}
            onSubmit={async (values) => {
              await createMutation.mutateAsync(values)
              setCreateOpen(false)
            }}
            onCancel={() => setCreateOpen(false)}
            busy={createMutation.isPending}
          />
        </DialogContent>
      </Dialog>

      <DeclineDialog />
      <RescheduleDialog />

      <AlertDialog open={cancelling !== null} onOpenChange={(open) => !open && setCancelling(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Cancelar pedido</AlertDialogTitle>
            <AlertDialogDescription>
              Tem a certeza que pretende cancelar o pedido “{cancelling?.title}”?
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel asChild>
              <Button variant="outline">Voltar</Button>
            </AlertDialogCancel>
            <AlertDialogAction asChild>
              <Button
                variant="destructive"
                loading={cancelMutation.isPending}
                onClick={() => {
                  if (cancelling) void cancelMutation.mutateAsync(cancelling.id)
                  setCancelling(null)
                }}
              >
                Cancelar pedido
              </Button>
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  )
}