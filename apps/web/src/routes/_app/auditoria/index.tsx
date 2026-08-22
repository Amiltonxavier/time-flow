import { createFileRoute } from '@tanstack/react-router'
import { useState } from 'react'
import { usePageTitle } from '@/app/page-title'
import { PageHeader } from '@/shared/components/page-header'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/shared/components/select'
import { ErrorState } from '@/shared/components/error-state'
import { PageSkeleton } from '@/shared/components/skeleton'
import { AUDIT_ACTION_LABELS, AUDIT_RESOURCE_LABELS } from '@/shared/constants/enums'
import { useAuditLogs } from './-queries'
import { AuditLogsTable } from './-components/table'

export const Route = createFileRoute('/_app/auditoria/')({
  component: RouteComponent
})

function RouteComponent() {
  usePageTitle('Auditoria')
  const [resource, setResource] = useState('')
  const [action, setAction] = useState('')

  const { data: logs, isPending, isError, refetch } = useAuditLogs({
    resource: resource || undefined,
    action: action || undefined
  })

  if (isPending) return <PageSkeleton />
  if (isError) return <ErrorState onRetry={() => refetch()} />

  return (
    <div className="flex flex-col gap-4 p-4">
      <PageHeader title="Auditoria" description="Registo de ações efetuadas no sistema." />

      <div className="flex flex-wrap items-end gap-3 rounded-lg border border-border bg-background p-4">
        <label className="flex flex-col gap-1.5 text-sm">
          Entidade
          <Select value={resource} onValueChange={setResource}>
            <SelectTrigger className="w-44">
              <SelectValue placeholder="Todas" />
            </SelectTrigger>
            <SelectContent>
              {Object.entries(AUDIT_RESOURCE_LABELS).map(([value, label]) => (
                <SelectItem key={value} value={value}>
                  {label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </label>
        <label className="flex flex-col gap-1.5 text-sm">
          Ação
          <Select value={action} onValueChange={setAction}>
            <SelectTrigger className="w-44">
              <SelectValue placeholder="Todas" />
            </SelectTrigger>
            <SelectContent>
              {Object.entries(AUDIT_ACTION_LABELS).map(([value, label]) => (
                <SelectItem key={value} value={value}>
                  {label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </label>
      </div>

      <AuditLogsTable logs={logs ?? []} />
    </div>
  )
}
