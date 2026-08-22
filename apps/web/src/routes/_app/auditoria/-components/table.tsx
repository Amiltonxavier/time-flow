import type { Options } from 'datatables.net'
import { DataTableShared } from '@/shared/components/data-table'
import { Badge } from '@/shared/components/badge'
import { formatDateTime } from '@/shared/utils/date'
import { AUDIT_ACTION_LABELS, AUDIT_RESOURCE_LABELS } from '@/shared/constants/enums'
import type { AuditLog } from '@/shared/types/api-types'

export interface AuditLogsTableProps {
  logs: AuditLog[]
}

const ACTION_TONE: Record<string, 'success' | 'warning' | 'destructive' | 'info' | 'muted'> = {
  CREATE: 'success',
  APPROVE: 'success',
  CONFIRM: 'success',
  COMPLETE: 'success',
  UPDATE: 'info',
  LOGIN: 'info',
  START: 'info',
  DELETE: 'destructive',
  DECLINE: 'destructive',
  CANCEL: 'destructive',
  POSTPONE: 'warning',
  LOGOUT: 'muted'
}

const RESOURCE_TONE: Record<string, 'default' | 'outline' | 'muted'> = {
  User: 'outline',
  Event: 'outline'
}

function actionTone(action: string): 'success' | 'warning' | 'destructive' | 'info' | 'muted' {
  if (action === 'DELETE') return 'destructive'
  return ACTION_TONE[action] ?? 'info'
}

function truncate(value: string, max: number): string {
  return value.length > max ? `${value.slice(0, max)}…` : value
}

const columns: Options['columns'] = [
  {
    title: 'Data e hora',
    data: 'createdAt',
    name: 'createdAt',
    width: '150px',
    render: (data: string) => formatDateTime(data)
  },
  {
    title: 'Entidade',
    data: 'resource',
    name: 'resource',
    width: '110px'
  },
  {
    title: 'Ação',
    data: 'action',
    name: 'action',
    width: '150px'
  },
  {
    title: 'Utilizador',
    data: 'actor.name',
    name: 'actor',
    width: '220px',
    defaultContent: '—',
    render: (_data: unknown, _type: string, row: unknown) => {
      const log = row as AuditLog
      return log.actor?.email ? `${log.actor.name} (${log.actor.email})` : (log.actor?.name ?? 'Sistema')
    }
  },
  {
    title: 'Recurso',
    data: 'resourceId',
    name: 'resourceId',
    width: '140px'
  },
  {
    title: 'Detalhes',
    data: 'metadata',
    name: 'metadata',
    orderable: false,
    render: (data: Record<string, unknown> | null) =>
      data ? truncate(JSON.stringify(data), 90) : '—'
  }
]

const slots: Record<string, (data: unknown, row: unknown) => React.ReactNode> = {
  resource: (data) => (
    <Badge tone={RESOURCE_TONE[data as string] ?? 'outline'}>
      {AUDIT_RESOURCE_LABELS[data as string] ?? (data as string)}
    </Badge>
  ),
  action: (data) => (
    <Badge tone={actionTone(data as string)}>
      {AUDIT_ACTION_LABELS[data as string] ?? (data as string)}
    </Badge>
  ),
  resourceId: (data) =>
    data ? (
      <span className="dt-cell-mono" title={data as string}>
        {truncate(data as string, 16)}
      </span>
    ) : (
      <span className="dt-cell-muted">—</span>
    )
}

export function AuditLogsTable({ logs }: AuditLogsTableProps) {
  return (
    <DataTableShared
      id="audit-logs-table"
      data={logs}
      columns={columns}
      slots={slots}
      options={{ order: [[0, 'desc']] }}
    />
  )
}