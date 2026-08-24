import { createFileRoute } from '@tanstack/react-router'
import { useState } from 'react'
import { Plus, Search } from 'lucide-react'
import { usePageTitle } from '@/app/page-title'
import { PageHeader } from '@/shared/components/page-header'
import { Button } from '@/shared/components/button'
import { Input } from '@/shared/components/input'
import { EmptyState } from '@/shared/components/empty-state'
import { ErrorState } from '@/shared/components/error-state'
import { PageSkeleton } from '@/shared/components/skeleton'
import { useUsers } from './-queries'
import { useUserPermissions } from '@/core/hooks/use-user-permissions'
import type { StatusFilter } from './-types'
import { UsersTable } from './-components/users-table'
import { useSelected } from '@/core/hooks/use-selected'
import { ACTION_TYPES, type ActionType } from '@/shared/constants/actions'
import type { UserRecord } from '@/shared/types/api-types'
import { CreateUser } from './-components/create'
import UpdateUser from './-components/update'
import DeleteUser from './-components/delete'
import RevokeSessions from './-components/revoke-sessions'

export const Route = createFileRoute('/_app/utilizadores/')({
  component: RouterComponent
})

function RouterComponent() {
  usePageTitle('Utilizadores')

  const { has } = useUserPermissions()
  const [search, setSearch] = useState('')
  const [statusFilter, setStatusFilter] = useState<StatusFilter>('')
  const { data: users, isPending, isError, refetch } = useUsers({ search, status: statusFilter || undefined })

  const { clearSelection, isSelected, onSelect, selectedAction, selectedItem } = useSelected<UserRecord, ActionType>()

  const isAdmin = has('user:update')

  const [creating, setCreating] = useState(false)

  if (isPending) return <PageSkeleton />
  if (isError) return <ErrorState onRetry={() => refetch()} />

  return (
    <>
      <div className="flex flex-col gap-4 p-4">
        <PageHeader
          title="Utilizadores"
          description="Gestão de contas e acessos."
          actions={
            isAdmin ? (
              <Button onClick={() => setCreating(true)}>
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
          <UsersTable
            users={users ?? []}
            showActions={isAdmin}
            onEdit={(user) => onSelect(user, ACTION_TYPES.UPDATE)}
            onDelete={(user) => onSelect(user, ACTION_TYPES.DELETE)}
            onRevokeSessions={(user) => onSelect(user, ACTION_TYPES.REVOKE)}
          />
        )}
      </div>

      {ACTION_TYPES.UPDATE === selectedAction && isSelected && selectedItem && (
        <UpdateUser onOpenChange={clearSelection} open={isSelected} selected={selectedItem} />
      )}

      {ACTION_TYPES.DELETE === selectedAction && isSelected && selectedItem && (
        <DeleteUser onOpenChange={clearSelection} open={isSelected} selected={selectedItem} />
      )}

      {ACTION_TYPES.REVOKE === selectedAction && isSelected && selectedItem && (
        <RevokeSessions onOpenChange={clearSelection} open={isSelected} selected={selectedItem} />
      )}

      {creating && <CreateUser open={creating} onOpenChange={() => setCreating(false)} />}
    </>
  )
}
