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
import { useUserPermissions } from '@/core/hooks/use-user-permissions'
import { usePeople } from './-queries/queries'
import type { Person } from '@/shared/types/api-types'
import { useSelected } from '@/core/hooks/use-selected'
import { ACTION_TYPES, type ActionType } from '@/shared/constants/actions'
import UpdatePerson from './-components/update'
import DeletePerson from './-components/delete'
import { CreatePerson } from './-components/create'
import { PeopleTable } from './-components/people-table'

export const Route = createFileRoute('/_app/pessoas/')({
  component: RouteComponent
})

function RouteComponent() {
  usePageTitle('Pessoas')
  const [search, setSearch] = useState('')
  const { data: people, isPending, isError, refetch } = usePeople({ search })
  const { clearSelection, isSelected, onSelect, selectedAction, selectedItem } = useSelected<Person, ActionType>()
  const { has } = useUserPermissions()

  const canCreate = has('people:create')
  const canUpdate = has('people:update')
  const canDelete = has('people:delete')

  const [creating, setCreating] = useState(false)

  if (isPending) return <PageSkeleton />
  if (isError) return <ErrorState onRetry={() => refetch()} />

  return (
    <>
      <div className="flex flex-col gap-4 p-4">
        <PageHeader
          title="Pessoas"
          description="Gestão de contactos e participantes."
          actions={
            canCreate ? (
              <Button onClick={() => setCreating(true)}>
                <Plus className="size-4" aria-hidden />
                Nova pessoa
              </Button>
            ) : undefined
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
              search || !canCreate ? undefined : (
                <Button onClick={() => setCreating(true)}>
                  <Plus className="size-4" aria-hidden />
                  Criar pessoa
                </Button>
              )
            }
          />
        ) : (
          <PeopleTable
            people={people ?? []}
            canUpdate={canUpdate}
            canDelete={canDelete}
            onEdit={(person) => onSelect(person, ACTION_TYPES.UPDATE)}
            onDelete={(person) => onSelect(person, ACTION_TYPES.DELETE)}
          />
        )}
      </div>

      {canUpdate && ACTION_TYPES.UPDATE === selectedAction && isSelected && selectedItem && (
        <UpdatePerson onOpenChange={clearSelection} open={isSelected} selected={selectedItem} />
      )}

      {canDelete && ACTION_TYPES.DELETE === selectedAction && isSelected && selectedItem && (
        <DeletePerson onOpenChange={clearSelection} open={isSelected} selected={selectedItem} />
      )}

      {creating && <CreatePerson open={creating} onOpenChange={() => setCreating(false)} />}
    </>
  )
}
