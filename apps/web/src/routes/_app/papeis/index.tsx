import { createFileRoute } from '@tanstack/react-router'
import { useState } from 'react'
import { usePageTitle } from '@/app/page-title'
import { PageHeader } from '@/shared/components/page-header'
import { Card, CardContent, CardHeader, CardTitle } from '@/shared/components/card'
import { Badge } from '@/shared/components/badge'
import { Button } from '@/shared/components/button'
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/shared/components/dialog'
import { EmptyState } from '@/shared/components/empty-state'
import { ErrorState } from '@/shared/components/error-state'
import { PageSkeleton } from '@/shared/components/skeleton'
import { useRoles, useSystemRoles, useCreateRole } from './-queries'
import { RoleForm } from './-components/role-form'
import type { RoleFormValues } from './-schemas/schemas'
import { ROLE_LABELS, PERMISSION_LABELS } from '@/shared/constants/enums'
import { DEFAULT_ROLE_PERMISSIONS } from '@/core/auth/permissions'

export const Route = createFileRoute('/_app/papeis/')({
  component: RouteComponent
})

 function RouteComponent() {
  usePageTitle('Papeis e permissões')
  const { data: roles, isPending, isError, refetch } = useRoles()
  const { data: systemRoles } = useSystemRoles()
  const createRoleMutation = useCreateRole()

  const [dialogOpen, setDialogOpen] = useState(false)

  const handleCreate = async (values: RoleFormValues) => {
    await createRoleMutation.mutateAsync(values)
    setDialogOpen(false)
  }

  if (isPending) return <PageSkeleton />
  if (isError) return <ErrorState onRetry={() => refetch()} />

  return (
    <div className="flex flex-col gap-4 p-4">
      <PageHeader
        title="Papeis e permissões"
        description="Perfil de acesso de cada papel."
        actions={
          <Button onClick={() => setDialogOpen(true)}>Novo perfil</Button>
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
                    {ROLE_LABELS[role.key as keyof typeof ROLE_LABELS] ?? role.name}
                    {!role.isSystem && <Badge tone="info">Personalizado</Badge>}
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

      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Novo perfil</DialogTitle>
            <DialogDescription>Crie um perfil personalizado com as permissões necessárias.</DialogDescription>
          </DialogHeader>
          <RoleForm
            onSubmit={handleCreate}
            onCancel={() => setDialogOpen(false)}
            busy={createRoleMutation.isPending}
          />
        </DialogContent>
      </Dialog>
    </div>
  )
}