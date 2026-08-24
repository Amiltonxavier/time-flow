import { createFileRoute } from '@tanstack/react-router'
import { useState } from 'react'
import { Pencil, Trash2 } from 'lucide-react'
import { usePageTitle } from '@/app/page-title'
import { PageHeader } from '@/shared/components/page-header'
import { Card, CardContent, CardHeader, CardTitle } from '@/shared/components/card'
import { Badge } from '@/shared/components/badge'
import { Button } from '@/shared/components/button'
import { EmptyState } from '@/shared/components/empty-state'
import { ErrorState } from '@/shared/components/error-state'
import { PageSkeleton } from '@/shared/components/skeleton'
import { useRoles, useSystemRoles } from './-queries'
import { ROLE_LABELS, PERMISSION_LABELS } from '@/shared/constants/enums'
import { DEFAULT_ROLE_PERMISSIONS } from '@/core/auth/permissions'
import { useSelected } from '@/core/hooks/use-selected'
import { ACTION_TYPES, type ActionType } from '@/shared/constants/actions'
import type { RoleRecord } from '@/shared/types/api-types'
import { useUserPermissions } from '@/core/hooks/use-user-permissions'
import { CreateRole } from './-components/create'
import UpdateRole from './-components/update'
import DeleteRole from './-components/delete'

export const Route = createFileRoute('/_app/papeis/')({
  component: RouteComponent
})

function RouteComponent() {
  usePageTitle('Papeis e permissões')
  const { data: roles, isPending, isError, refetch } = useRoles()
  const { data: systemRoles } = useSystemRoles()
  const { clearSelection, isSelected, onSelect, selectedAction, selectedItem } = useSelected<RoleRecord, ActionType>()
  const { has } = useUserPermissions()
  const canCreate = has('role:create')
  const canUpdate = has('role:update')

  const [creating, setCreating] = useState(false)

  if (isPending) return <PageSkeleton />
  if (isError) return <ErrorState onRetry={() => refetch()} />

  return (
    <>
      <div className="flex flex-col gap-4 p-4">
        <PageHeader
          title="Papeis e permissões"
          description="Perfil de acesso de cada papel."
          actions={
            canCreate ? (
              <Button onClick={() => setCreating(true)}>Novo perfil</Button>
            ) : undefined
          }
        />

        {systemRoles && systemRoles.length > 0 && (
          <Card>
            <CardHeader>
              <CardTitle className="text-base">Papéis de sistema</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="flex flex-wrap gap-1.5">
                {systemRoles.map((key) => (
                  <Badge key={key} tone="muted">{ROLE_LABELS[key] ?? key}</Badge>
                ))}
              </div>
            </CardContent>
          </Card>
        )}

        {roles && roles.length === 0 ? (
          <EmptyState title="Sem papeis" description="Não existem papeis definidos." />
        ) : (
          <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
            {(roles ?? []).map((role) => {
              const permissionKeys =
                role.permissions?.map((permission) => permission.key) ??
                (role.isSystem ? DEFAULT_ROLE_PERMISSIONS[role.key] ?? [] : [])
              return (
                <Card key={role.id}>
                  <CardHeader>
                    <CardTitle className="flex items-center justify-between text-base">
                      <span className="truncate">{role.name}</span>
                      <div className="flex items-center gap-1">
                        {!role.isSystem && <Badge tone="info">Personalizado</Badge>}
                        {canUpdate && (
                          <Button variant="ghost" size="icon" aria-label={`Editar ${role.name}`} onClick={() => onSelect(role, ACTION_TYPES.UPDATE)}>
                            <Pencil className="size-4" aria-hidden />
                          </Button>
                        )}
                        {canUpdate && !role.isSystem && (
                          <Button variant="ghost" size="icon" className="text-destructive" aria-label={`Eliminar ${role.name}`} onClick={() => onSelect(role, ACTION_TYPES.DELETE)}>
                            <Trash2 className="size-4" aria-hidden />
                          </Button>
                        )}
                      </div>
                    </CardTitle>
                    {role.description && (
                      <p className="text-sm text-muted-foreground">{role.description}</p>
                    )}
                  </CardHeader>
                  <CardContent>
                    {permissionKeys.length > 0 ? (
                      <div className="flex flex-wrap gap-1.5">
                        {permissionKeys.map((key) => (
                          <Badge key={key} tone="muted">
                            {PERMISSION_LABELS[key] ?? key}
                          </Badge>
                        ))}
                      </div>
                    ) : (
                      <p className="text-sm text-muted-foreground">Sem permissões específicas.</p>
                    )}
                  </CardContent>
                </Card>
              )
            })}
          </div>
        )}
      </div>

      {canUpdate && ACTION_TYPES.UPDATE === selectedAction && isSelected && selectedItem && (
        <UpdateRole onOpenChange={clearSelection} open={isSelected} selected={selectedItem} />
      )}

      {canUpdate && ACTION_TYPES.DELETE === selectedAction && isSelected && selectedItem && (
        <DeleteRole onOpenChange={clearSelection} open={isSelected} selected={selectedItem} />
      )}

      {creating && <CreateRole open={creating} onOpenChange={() => setCreating(false)} />}
    </>
  )
}
