import { createFileRoute } from '@tanstack/react-router'
import { useState } from 'react'
import { Plus, Search } from 'lucide-react'
import { useNavigate } from '@tanstack/react-router'
import { usePageTitle } from '@/app/page-title'
import { PageHeader } from '@/shared/components/page-header'
import { Button } from '@/shared/components/button'
import { Input } from '@/shared/components/input'
import { Badge } from '@/shared/components/badge'
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/shared/components/dialog'
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle } from '@/shared/components/alert-dialog'
import { EmptyState } from '@/shared/components/empty-state'
import { ErrorState } from '@/shared/components/error-state'
import { PageSkeleton } from '@/shared/components/skeleton'
import { Avatar } from '@/shared/components/avatar'
import { usePeople, useCreatePerson, useUpdatePerson, useDeletePerson } from './-queries/queries'
import type { Person } from '@/shared/types/api-types'
import { PersonForm } from './-components/person-form'
import type { PersonFormValues } from './-schema/schemas'

export const Route = createFileRoute('/_app/pessoas/')({
  component: RouteComponent
})



function RouteComponent() {
  usePageTitle('Pessoas')
  const navigate = useNavigate()
  const [search, setSearch] = useState('')
  const { data: people, isPending, isError, refetch } = usePeople({ search })
  const createMutation = useCreatePerson()
  const updateMutation = useUpdatePerson()
  const deleteMutation = useDeletePerson()

  const [dialogOpen, setDialogOpen] = useState(false)
  const [editing, setEditing] = useState<Person | null>(null)
  const [deleting, setDeleting] = useState<Person | null>(null)

  const handleSubmit = async (values: PersonFormValues) => {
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
        title="Pessoas"
        description="Gestão de contactos e participantes."
        actions={
          <Button onClick={() => { setEditing(null); setDialogOpen(true) }}>
            <Plus className="size-4" aria-hidden />
            Nova pessoa
          </Button>
        }
      />

      <div className="relative max-w-sm">
        <Search className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" aria-hidden />
        <Input
          className="pl-9"
          placeholder="Pesquisar por nome ou email"
          value={search}
          onChange={(event) => setSearch(event.target.value)}
        />
      </div>

      {people && people.length === 0 ? (
        <EmptyState
          title="Sem pessoas"
          description={search ? 'Nenhum resultado para a pesquisa.' : 'Crie a primeira pessoa.'}
          action={
            search ? undefined : (
              <Button onClick={() => setDialogOpen(true)}>
                <Plus className="size-4" aria-hidden />
                Criar pessoa
              </Button>
            )
          }
        />
      ) : (
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {(people ?? []).map((person) => (
            <button
              key={person.id}
              type="button"
              onClick={() => navigate({ to: '/pessoas/$id', params: { id: person.id } })}
              className="group flex cursor-pointer items-start gap-3 rounded-lg border border-border bg-background p-4 text-left transition-colors hover:bg-accent"
            >
              <Avatar name={person.name} />
              <div className="min-w-0 flex-1">
                <p className="truncate font-medium group-hover:underline">{person.name}</p>
                <p className="truncate text-sm text-muted-foreground">{person.email}</p>
                <div className="mt-2 flex flex-wrap items-center gap-1.5">
                  {person.status === 'ACTIVE' ? <Badge tone="success">Ativo</Badge> : <Badge tone="muted">Inativo</Badge>}
                  {person.title && <Badge tone="info">{person.title}</Badge>}
                </div>
              </div>
            </button>
          ))}
        </div>
      )}

      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>{editing ? 'Editar pessoa' : 'Nova pessoa'}</DialogTitle>
            <DialogDescription>Preencha os dados da pessoa.</DialogDescription>
          </DialogHeader>
          <PersonForm
            initialValues={editing ? { name: editing.name, title: editing.title ?? undefined, email: editing.email ?? undefined, phone: editing.phone ?? undefined, timezone: editing.timezone ?? 'UTC', status: editing.status } : undefined}
            onSubmit={handleSubmit}
            onCancel={() => { setDialogOpen(false); setEditing(null) }}
            busy={createMutation.isPending || updateMutation.isPending}
            submitLabel={editing ? 'Guardar alterações' : 'Criar pessoa'}
          />
        </DialogContent>
      </Dialog>

      <AlertDialog open={deleting !== null} onOpenChange={(open) => !open && setDeleting(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Eliminar pessoa</AlertDialogTitle>
            <AlertDialogDescription>
              Tem a certeza que pretende eliminar “{deleting?.name}”? Os eventos associados não serão apagados.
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