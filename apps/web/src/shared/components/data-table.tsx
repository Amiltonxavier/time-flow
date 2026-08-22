import { forwardRef } from 'react'
import DataTable from 'datatables.net-react'
import DataTablesCore from 'datatables.net-dt'
import 'datatables.net-buttons'
import 'datatables.net-buttons/js/buttons.html5.mjs'
import type { Options } from 'datatables.net'
import { mergeDataTableOptions } from '@/core/data-table/config'

DataTable.use(DataTablesCore)

export interface DataTableSharedProps {
  data?: unknown[]
  columns: Options['columns']
  options?: Options
  serverSide?: boolean
  ajax?: Options['ajax']
  className?: string
  id?: string
  slots?: Record<string, (data: unknown, row: unknown) => React.ReactNode>
}

export const DataTableShared = forwardRef<{ dt: () => unknown | null }, DataTableSharedProps>(
  ({ data, columns, options, serverSide, ajax, className, id, slots }, ref) => (
    <DataTable
      id={id}
      ref={ref as never}
      data={data}
      columns={columns}
      ajax={serverSide ? ajax : undefined}
      className={className}
      slots={slots}
      options={mergeDataTableOptions(options)}
    />
  )
)
DataTableShared.displayName = 'DataTableShared'