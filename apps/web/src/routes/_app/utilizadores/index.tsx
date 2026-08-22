import { createFileRoute } from '@tanstack/react-router'
import { useState } from 'react'
import {  Plus,  ShieldOff,  Search } from 'lucide-react'
import { usePageTitle } from '@/app/page-title'
import { PageHeader } from '@/shared/components/page-header'
import { Button } from '@/shared/components/button'
import { Input } from '@/shared/components/input'
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/shared/components/dialog'
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle } from '@/shared/components/alert-dialog'
import { EmptyState } from '@/shared/components/empty-state'
import { ErrorState } from '@/shared/components/error-state'
import { PageSkeleton } from '@/shared/components/skeleton'
import { useUsers, useCreateUser, useUpdateUser, useDeleteUser, useRevokeUserSessions } from './-queries'
import type { UserRecord } from '@/shared/types/api-types'

import { useSession } from '@/core/auth/session'
import { hasPermission } from '@/core/auth/permissions'
import type { UserFormValues } from './-schema/schema'
import { UserForm } from './-components/user-form'
import type { StatusFilter, UpdateUserPayload } from './-types'
import { UsersTable } from './-components/users-table'

export const Route = createFileRoute('/_app/utilizadores/')({
  component: RouterComponent
})

function RouterComponent() {
  usePageTitle('Utilizadores')

  const currentRoles = useSession((state) => state.roles)
  const [search, setSearch] = useState('')
  const [statusFilter, setStatusFilter] = useState<StatusFilter>('')
  const { data: users, isPending, isError, refetch } = useUsers({ search, status: statusFilter || undefined })
  const createMutation = useCreateUser()
  const updateMutation = useUpdateUser()
  const deleteMutation = useDeleteUser()
  const revokeSessionsMutation = useRevokeUserSessions()

  const [dialogOpen, setDialogOpen] = useState(false)
  const [editing, setEditing] = useState<UserRecord | null>(null)
  const [deleting, setDeleting] = useState<UserRecord | null>(null)
  const [revoking, setRevoking] = useState<UserRecord | null>(null)

  const isAdmin = hasPermission(currentRoles, 'user:update')

  const handleSubmit = async (values: UserFormValues) => {
    if (editing) {
      const payload: UpdateUserPayload = { name: values.name }
      if (values.password) payload.password = values.password
      await updateMutation.mutateAsync({
        id: editing.id,
        payload,
        currentRoleKey: editing.roles?.[0]?.role.key,
        nextRoleKey: values.role
      })
    } else {
      await createMutation.mutateAsync(values as UserFormValues & { password: string })
    }
    setDialogOpen(false)
    setEditing(null)
  }

  if (isPending) return <PageSkeleton />
  if (isError) return <ErrorState onRetry={() => refetch()} />

  return (
    <div className="flex flex-col gap-4 p-4">
      <PageHeader
        title="Utilizadores"
        description="Gestão de contas e acessos."
        actions={
          isAdmin ? (
            <Button onClick={() => { setEditing(null); setDialogOpen(true) }}>
              <Plus className="size-4" aria-hidden />
              Novo utilizador
            </Button>
          ) : undefined
        }
      />

      <div className="flex flex-wrap items-center gap-3">
        <div className="relative max-w-sm flex-1">
          <Search className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" aria-hidden />
          <Input
            className="pl-9"
            placeholder="Pesquisar por nome ou email"
            value={search}
            onChange={(event) => setSearch(event.target.value)}
          />
        </div>
        <select
          aria-label="Filtrar por estado"
          className="h-9 rounded-md border border-border bg-background px-3 text-sm"
          value={statusFilter}
          onChange={(event) => setStatusFilter(event.target.value as StatusFilter)}
        >
          <option value="">Todos os estados</option>
          <option value="ACTIVE">Ativos</option>
          <option value="INACTIVE">Inativos</option>
          <option value="SUSPENDED">Suspensos</option>
          <option value="PENDING">Pendentes</option>
        </select>
      </div>

      {users && users.length === 0 ? (
        <EmptyState title="Sem utilizadores" description={search || statusFilter ? 'Nenhum resultado para os filtros aplicados.' : 'Crie o primeiro utilizador.'} />
      ) : (
        <UsersTable users={users ?? []} />
      )}

      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{editing ? 'Editar utilizador' : 'Novo utilizador'}</DialogTitle>
            <DialogDescription>Preencha os dados da conta.</DialogDescription>
          </DialogHeader>
          <UserForm
            initialValues={editing ? { name: editing.name, email: editing.email, role: editing.roles?.[0]?.role.key ?? 'MEMBER' } : undefined}
            onSubmit={handleSubmit}
            onCancel={() => { setDialogOpen(false); setEditing(null) }}
            busy={createMutation.isPending || updateMutation.isPending}
            submitLabel={editing ? 'Guardar alterações' : 'Criar utilizador'}
          />
        </DialogContent>
      </Dialog>

      <AlertDialog open={revoking !== null} onOpenChange={(open) => !open && setRevoking(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Revogar sessões</AlertDialogTitle>
            <AlertDialogDescription>
              Terminar todas as sessões ativas de “{revoking?.name}”? O utilizador terá de iniciar sessão novamente.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel asChild>
              <Button variant="outline">Voltar</Button>
            </AlertDialogCancel>
            <AlertDialogAction asChild>
              <Button
                loading={revokeSessionsMutation.isPending}
                onClick={() => {
                  if (revoking) void revokeSessionsMutation.mutateAsync(revoking.id)
                  setRevoking(null)
                }}
              >
                <ShieldOff className="size-4" aria-hidden />
                Revogar sessões
              </Button>
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      <AlertDialog open={deleting !== null} onOpenChange={(open) => !open && setDeleting(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Eliminar utilizador</AlertDialogTitle>
            <AlertDialogDescription>
              Tem a certeza que pretende eliminar “{deleting?.name}”?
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
