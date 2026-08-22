import { createFileRoute } from '@tanstack/react-router'
import { useState } from 'react'
import { Plus, Pencil, Trash2 } from 'lucide-react'
import { usePageTitle } from '@/app/page-title'
import { PageHeader } from '@/shared/components/page-header'
import { Button } from '@/shared/components/button'
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/shared/components/dialog'
import { Badge } from '@/shared/components/badge'
import { EmptyState } from '@/shared/components/empty-state'
import { ErrorState } from '@/shared/components/error-state'
import { PageSkeleton } from '@/shared/components/skeleton'
import { useLocations, useCreateLocation, useUpdateLocation, useDeleteLocation } from './-queries/queries'
import type { LocationSummary } from '@/shared/types/api-types'
import { LocationForm } from './-components/location-form'
import type { LocationFormValues } from './-schema/schemas'
import { LOCATION_TYPE_LABELS } from '@/shared/constants/enums'
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle } from '@/shared/components/alert-dialog'



export const Route = createFileRoute('/_app/locais/')({
  component: RouteComponent
})

function RouteComponent() {
  usePageTitle('Locais')
  const { data: locations, isPending, isError, refetch } = useLocations()
  const createMutation = useCreateLocation()
  const updateMutation = useUpdateLocation()
  const deleteMutation = useDeleteLocation()

  const [dialogOpen, setDialogOpen] = useState(false)
  const [editing, setEditing] = useState<LocationSummary | null>(null)
  const [deleting, setDeleting] = useState<LocationSummary | null>(null)

  const handleSubmit = async (values: LocationFormValues) => {
    if (editing) {
      await updateMutation.mutateAsync({ id: editing.id, payload: values })
    } else {
      await createMutation.mutateAsync(values)
    }
    setDialogOpen(false)
    setEditing(null)
  }

  if (isPending) return <PageSkeleton />
  if (isError) return <ErrorState onRetry={() => refetch()} />

  return (
    <div className="flex flex-col gap-4 p-4">
      <PageHeader
        title="Locais"
        description="Salas, gabinetes e outros espaços para eventos."
        actions={
          <Button onClick={() => { setEditing(null); setDialogOpen(true) }}>
            <Plus className="size-4" aria-hidden />
            Novo local
          </Button>
        }
      />

      {locations && locations.length === 0 ? (
        <EmptyState
          title="Sem locais registados"
          description="Crie o primeiro local para associar a eventos."
          action={
            <Button onClick={() => setDialogOpen(true)}>
              <Plus className="size-4" aria-hidden />
              Criar local
            </Button>
          }
        />
      ) : (
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {(locations ?? []).map((location) => (
            <div key={location.id} className="flex flex-col gap-2 rounded-lg border border-border bg-background p-4">
              <div className="flex items-start justify-between gap-2">
                <div className="min-w-0">
                  <p className="truncate font-medium">{location.name}</p>
                  <p className="text-sm text-muted-foreground">{LOCATION_TYPE_LABELS[location.type]}</p>
                </div>
                <div className="flex shrink-0 items-center gap-1">
                  <Button variant="ghost" size="icon" aria-label={`Editar ${location.name}`} onClick={() => { setEditing(location); setDialogOpen(true) }}>
                    <Pencil className="size-4" aria-hidden />
                  </Button>
                  <Button variant="ghost" size="icon" className="text-destructive" aria-label={`Eliminar ${location.name}`} onClick={() => setDeleting(location)}>
                    <Trash2 className="size-4" aria-hidden />
                  </Button>
                </div>
              </div>
              <div className="flex flex-wrap items-center gap-2 text-sm text-muted-foreground">
                {location.capacity && <span>Capacidade: {location.capacity}</span>}
                {location.address && <span className="truncate">{location.address}</span>}
              </div>
              <div>
                {location.isActive ? <Badge tone="success">Ativo</Badge> : <Badge tone="muted">Inativo</Badge>}
              </div>
            </div>
          ))}
        </div>
      )}

      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{editing ? 'Editar local' : 'Novo local'}</DialogTitle>
            <DialogDescription>Preencha os dados do local.</DialogDescription>
          </DialogHeader>
          <LocationForm
            initialValues={editing ? { name: editing.name, type: editing.type, address: editing.address ?? undefined, capacity: editing.capacity ?? undefined, isActive: editing.isActive } : undefined}
            onSubmit={handleSubmit}
            onCancel={() => { setDialogOpen(false); setEditing(null) }}
            busy={createMutation.isPending || updateMutation.isPending}
            submitLabel={editing ? 'Guardar alterações' : 'Criar local'}
          />
        </DialogContent>
      </Dialog>

      <AlertDialog open={deleting !== null} onOpenChange={(open) => !open && setDeleting(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Eliminar local</AlertDialogTitle>
            <AlertDialogDescription>
              Tem a certeza que pretende eliminar o local “{deleting?.name}”?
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
                  if (deleting) void deleteMutation.mutateAsync(deleting.id)
                  setDeleting(null)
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