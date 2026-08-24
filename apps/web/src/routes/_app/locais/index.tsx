import { createFileRoute } from '@tanstack/react-router'
import { useState } from 'react'
import { Plus } from 'lucide-react'
import { usePageTitle } from '@/app/page-title'
import { PageHeader } from '@/shared/components/page-header'
import { Button } from '@/shared/components/button'
import { EmptyState } from '@/shared/components/empty-state'
import { ErrorState } from '@/shared/components/error-state'
import { PageSkeleton } from '@/shared/components/skeleton'
import { useLocations } from './-queries/queries'
import { useSelected } from '@/core/hooks/use-selected'
import { ACTION_TYPES, type ActionType } from '@/shared/constants/actions'
import type { LocationSummary } from '@/shared/types/api-types'
import { useUserPermissions } from '@/core/hooks/use-user-permissions'
import UpdateLocation from './-components/update'
import DeleteLocation from './-components/delete'
import { CreateLocation } from './-components/create'
import { LocationsTable } from './-components/locations-table'

export const Route = createFileRoute('/_app/locais/')({
  component: RouteComponent
})

function RouteComponent() {
  usePageTitle('Locais')
  const { data: locations, isPending, isError, refetch } = useLocations()
  const { clearSelection, isSelected, onSelect, selectedAction, selectedItem } = useSelected<LocationSummary, ActionType>()
  const { has } = useUserPermissions()
  const canCreate = has('location:create')
  const canUpdate = has('location:update')
  const canDelete = has('location:delete')

  const [creating, setCreating] = useState(false)

  if (isPending) return <PageSkeleton />
  if (isError) return <ErrorState onRetry={() => refetch()} />

  return (
    <>
      <div className="flex flex-col gap-4 p-4">
        <PageHeader
          title="Locais"
          description="Salas, gabinetes e outros espaços para eventos."
          actions={
            canCreate ? (
              <Button onClick={() => setCreating(true)}>
                <Plus className="size-4" aria-hidden />
                Novo local
              </Button>
            ) : undefined
          }
        />

        {locations && locations.length === 0 ? (
          <EmptyState
            title="Sem locais registados"
            description="Crie o primeiro local para associar a eventos."
            action={
              canCreate ? (
                <Button onClick={() => setCreating(true)}>
                  <Plus className="size-4" aria-hidden />
                  Criar local
                </Button>
              ) : undefined
            }
          />
        ) : (
          <LocationsTable
            locations={locations ?? []}
            canUpdate={canUpdate}
            canDelete={canDelete}
            onEdit={(location) => onSelect(location, ACTION_TYPES.UPDATE)}
            onDelete={(location) => onSelect(location, ACTION_TYPES.DELETE)}
          />
        )}
      </div>

      {canUpdate && ACTION_TYPES.UPDATE === selectedAction && isSelected && selectedItem && (
        <UpdateLocation onOpenChange={clearSelection} open={isSelected} selected={selectedItem} />
      )}

      {canDelete && ACTION_TYPES.DELETE === selectedAction && isSelected && selectedItem && (
        <DeleteLocation onOpenChange={clearSelection} open={isSelected} selected={selectedItem} />
      )}

      {creating && <CreateLocation open={creating} onOpenChange={() => setCreating(false)} />}
    </>
  )
}
