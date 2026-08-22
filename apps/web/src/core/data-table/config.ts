import type { Language, Options } from 'datatables.net'

import { DATATABLES_PT_PT } from '@/shared/utils/datatables'

export const dataTableDefaults: Options = {
  pageLength: 20,

  lengthMenu: [10, 20, 50, 100],

  autoWidth: false,

  language: DATATABLES_PT_PT as Language,

  layout: {
    topStart: {
      buttons: [
        {
          extend: 'csvHtml5',
          text: 'Exportar CSV',
          className: 'btn-outline',
        },
        {
          extend: 'pdfHtml5',
          text: 'Exportar PDF',
          className: 'btn-outline',
        },
      ],
    },

    topEnd: {
      search: {
        placeholder: 'Pesquisar...',
      },
    },

    bottomStart: 'info',

    bottomEnd: {
      pageLength: {},
      paging: {},
    },
  },
}

export function mergeDataTableOptions(
  overrides?: Options,
): Options {
  if (!overrides) {
    return dataTableDefaults
  }

  return {
    ...dataTableDefaults,
    ...overrides,

    language: {
      ...dataTableDefaults.language,
      ...overrides.language,
    },

    layout: {
      ...dataTableDefaults.layout,
      ...overrides.layout,
    },
  }
}