import type { Options, Language } from 'datatables.net'
import type { ApiMeta } from '@timeflow/types'
import { apiRequest } from '@/core/http/api-client'

export interface ServerSidePayload {
  rows: unknown[]
  meta: ApiMeta
}

/** Transforma a resposta paginada da API no formato esperado pelo DataTables. */
export function mapServerSideResponse(payload: ServerSidePayload): {
  recordsTotal: number
  recordsFiltered: number
  data: unknown[]
} {
  return {
    recordsTotal: payload.meta.total,
    recordsFiltered: payload.meta.total,
    data: payload.rows
  }
}

/**
 * Constrói a configuração `ajax` do DataTables a partir de um fetcher da API.
 * O fetcher recebe os parâmetros DataTables (page, limit, order, search).
 */
export function serverSideAjax(
  fetcher: (params: { page: number; limit: number; search?: string }) => Promise<ServerSidePayload>
): Pick<Options, 'serverSide' | 'ajax'> {
  return {
    serverSide: true,
    ajax: async (data: object, callback: (result: unknown) => void) => {
      try {
        const start = (data as { start?: unknown }).start
        const length = (data as { length?: unknown }).length
        const page = Number(start) > 0 ? Math.floor(Number(start) / Number(length)) + 1 : 1
        const limit = Number(length) || 20
        const search = String((data as { search?: { value?: string } }).search?.value ?? '')
        const payload = await fetcher({ page, limit, search: search || undefined })
        callback(mapServerSideResponse(payload))
      } catch {
        callback({ recordsTotal: 0, recordsFiltered: 0, data: [] })
      }
    }
  }
}

export { apiRequest }

export const DATATABLES_PT_PT = {
  emptyTable: 'Sem registos disponíveis',
  info: 'A mostrar _START_–_END_ de _TOTAL_ registos',
  infoEmpty: 'A mostrar 0 registos',
  infoFiltered: '(filtrado de _MAX_ registos no total)',
  lengthMenu: 'Mostrar _MENU_ por página',
  loadingRecords: 'A carregar…',
  processing: 'A processar…',
  search: 'Pesquisar:',
  zeroRecords: 'Não foram encontrados registos correspondentes',
  paginate: {
    first: 'Primeira',
    last: 'Última',
    next: 'Seguinte',
    previous: 'Anterior'
  }
} satisfies Partial<Language>