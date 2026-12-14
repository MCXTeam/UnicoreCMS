import { usePrimeVue } from 'primevue/config'
import type { ColumnProps } from 'primevue/column'

export default defineNuxtPlugin(() => {
  const { config } = usePrimeVue()
  const table = config.pt?.datatable
  config.pt = {
    ...config.pt,
    datatable: {
      ...table,
      column: {
        ...table?.column,
        bodyCell: ({ props }: { props: ColumnProps }) => ({
          'data-label': props.header || undefined,
          'data-control': props.rowReorder || props.selectionMode ? 'true' : undefined,
        }),
      },
    },
  }
})
