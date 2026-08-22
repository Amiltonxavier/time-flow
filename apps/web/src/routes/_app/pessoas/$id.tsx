import { createFileRoute } from '@tanstack/react-router'
import { useParams, useNavigate } from '@tanstack/react-router'
import { ArrowLeft, Pencil, Trash2, Mail, Phone, CalendarDays } from 'lucide-react'
import { useState } from 'react'
import { usePageTitle } from '@/app/page-title'
import { PageHeader } from '@/shared/components/page-header'
import { Button } from '@/shared/components/button'
import { Badge } from '@/shared/components/badge'
import { Card, CardContent, CardHeader, CardTitle } from '@/shared/components/card'
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/shared/components/dialog'
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle } from '@/shared/components/alert-dialog'
import { ErrorState } from '@/shared/components/error-state'
import { PageSkeleton } from '@/shared/components/skeleton'
import { Avatar } from '@/shared/components/avatar'
import { usePersonDetail, useUpdatePerson, useDeletePerson } from './-queries/queries'
import { PersonForm } from './-components/person-form'
import type { PersonFormValues } from './-schema/schemas'
import { CALENDAR_TYPE_LABELS } from '@/shared/constants/enums'
import type { CalendarType } from '@timeflow/types'

export const Route = createFileRoute('/_app/pessoas/$id')({
  component: RouteComponent
})

 function RouteComponent() {
  const { id } = useParams({ strict: false }) as { id: string }
  const navigate = useNavigate()
  const { data: person, isPending, isError, refetch } = usePersonDetail(id)
  usePageTitle(person?.name ?? '')

  const updateMutation = useUpdatePerson()
  const deleteMutation = useDeletePerson()

  const [editOpen, setEditOpen] = useState(false)
  const [deleteOpen, setDeleteOpen] = useState(false)

  if (isPending) return <PageSkeleton />
  if (isError || !person) return <ErrorState onRetry={() => refetch()} />

  const calendars: Array<{ id: string; name: string; type: CalendarType; status: string; isDefault?: boolean }> = person.calendars ?? []

  const handleSubmit = async (values: PersonFormValues) => {
    await updateMutation.mutateAsync({ id: person.id, payload: values })
    setEditOpen(false)
  }

  return (
    <div className="flex flex-col gap-4 p-4">
      <Button variant="ghost" className="w-fit" onClick={() => navigate({ to: '/pessoas' })}>
        <ArrowLeft className="size-4" aria-hidden />
        Voltar
      </Button>

      <PageHeader
        title={person.name}
        description={person.email ?? undefined}
        actions={
          <div className="flex gap-2">
            <Button variant="outline" onClick={() => setEditOpen(true)}>
              <Pencil className="size-4" aria-hidden />
              Editar
            </Button>
            <Button variant="destructive" onClick={() => setDeleteOpen(true)}>
              <Trash2 className="size-4" aria-hidden />
              Eliminar
            </Button>
          </div>
        }
      />

      <div className="grid gap-4 lg:grid-cols-3">
        <Card className="lg:col-span-1">
          <CardContent className="flex flex-col items-center gap-3 pt-6 text-center">
            <Avatar name={person.name} className="size-16 text-2xl" />
            <div>
              <p className="text-lg font-semibold">{person.name}</p>
              {person.status === 'ACTIVE' ? <Badge tone="success">Ativo</Badge> : <Badge tone="muted">Inativo</Badge>}
            </div>
            <div className="flex flex-col gap-1.5 text-sm text-muted-foreground">
              {person.title && <span>{person.title}</span>}
              {person.email && (
                <span className="inline-flex items-center gap-2">
                  <Mail className="size-4" aria-hidden />
                  {person.email}
                </span>
              )}
              {person.phone && (
                <span className="inline-flex items-center gap-2">
                  <Phone className="size-4" aria-hidden />
                  {person.phone}
                </span>
              )}
              {person.timezone && (
                <span className="inline-flex items-center gap-2">
                  <CalendarDays className="size-4" aria-hidden />
                  {person.timezone}
                </span>
              )}
            </div>
          </CardContent>
        </Card>

        <div className="flex flex-col gap-4 lg:col-span-2">
          <Card>
            <CardHeader>
              <CardTitle className="text-base">Agendas associadas</CardTitle>
            </CardHeader>
            <CardContent className="flex flex-col gap-2">
              {calendars.length === 0 ? (
                <p className="text-sm text-muted-foreground">Sem agendas associadas.</p>
              ) : (
                calendars.map((calendar) => (
                  <div key={calendar.id} className="flex flex-wrap items-center justify-between gap-2 rounded-md border border-border px-3 py-2">
                    <div className="flex min-w-0 flex-col">
                      <span className="truncate text-sm font-medium">{calendar.name}</span>
                      <span className="text-xs text-muted-foreground">
                        {CALENDAR_TYPE_LABELS[calendar.type] ?? calendar.type} 
                      </span>
                    </div>
                    <Badge tone={calendar.isDefault ? 'info' : 'muted'}>
                      {calendar.isDefault ? 'Agenda principal' : 'Agenda'}
                    </Badge>
                  </div>
                ))
              )}
            </CardContent>
          </Card>
        </div>
      </div>

      <Dialog open={editOpen} onOpenChange={setEditOpen}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>Editar pessoa</DialogTitle>
            <DialogDescription>Atualize os dados da pessoa.</DialogDescription>
          </DialogHeader>
          <PersonForm
            initialValues={{ name: person.name, title: person.title ?? undefined, email: person.email ?? undefined, phone: person.phone ?? undefined, timezone: person.timezone ?? 'UTC', status: person.status }}
            onSubmit={handleSubmit}
            onCancel={() => setEditOpen(false)}
            busy={updateMutation.isPending}
            submitLabel="Guardar alterações"
          />
        </DialogContent>
      </Dialog>

      <AlertDialog open={deleteOpen} onOpenChange={setDeleteOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Eliminar pessoa</AlertDialogTitle>
            <AlertDialogDescription>
              Tem a certeza que pretende eliminar “{person.name}”? Esta ação não pode ser revertida.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel asChild>
              <Button variant="outline">Voltar</Button>
            </AlertDialogCancel>
            <AlertDialogAction asChild>
              <Button
                variant="destructive"
                loading={deleteMutation.isPending}
                onClick={() => {
                  void deleteMutation.mutateAsync(person.id).then(() => navigate({ to: '/pessoas' }))
                }}
              >
                Eliminar
              </Button>
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  )
}