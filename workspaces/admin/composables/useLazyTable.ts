import type { DataTablePageEvent, DataTableSortEvent } from 'primevue/datatable'
import { sortTransform } from '~/helpers'
import { useLoadState } from '~/composables/useLoadState'
import { DEFAULT_ROWS, ROWS_PER_PAGE_OPTIONS } from '~/constants/table'

interface LazyTableOptions {
  url: string | (() => string)
  params?: () => Record<string, unknown>
  rows?: number
  sortBy?: string
}

interface Paginated<T> {
  data: T[]
  meta: { totalItems: number }
}

export function useLazyTable<T>(options: LazyTableOptions) {
  const { $api } = useNuxtApp()
  const items = ref<T[]>([]) as Ref<T[]>
  const total = ref(0)
  const page = ref(1)
  const rows = ref(options.rows ?? DEFAULT_ROWS)
  const sortBy = ref(options.sortBy ?? '')
  const search = ref('')
  const { loading, loaded, failed, query, run, bindings: stateOf } = useLoadState()

  function load() {
    const requested = search.value.trim()
    const url = typeof options.url === 'function' ? options.url() : options.url

    return run(
      () =>
        $api.get<Paginated<T>>(url, {
          params: {
            page: page.value,
            limit: rows.value,
            search: requested || undefined,
            sortBy: sortBy.value || undefined,
            ...options.params?.(),
          },
        }),
      ({ data }) => {
        items.value = data.data
        total.value = data.meta.totalItems
        query.value = requested
      },
    )
  }

  function onPage(event: DataTablePageEvent) {
    page.value = event.page + 1
    rows.value = event.rows
    return load()
  }

  function onSort(event: DataTableSortEvent) {
    sortBy.value = event.sortField ? sortTransform(event.sortOrder ?? 1, String(event.sortField)) : ''
    page.value = 1
    return load()
  }

  function applySearch() {
    page.value = 1
    return load()
  }

  function resetSearch() {
    search.value = ''
    return applySearch()
  }

  const first = computed(() => (page.value - 1) * rows.value)

  const bindings = computed(() => ({
    value: items.value,
    lazy: true,
    paginator: true,
    first: first.value,
    rows: rows.value,
    totalRecords: total.value,
    rowsPerPageOptions: ROWS_PER_PAGE_OPTIONS,
    loading: loading.value,
    onPage,
    onSort,
  }))

  const stateBindings = stateOf({ retry: load, reset: resetSearch })

  return {
    items,
    total,
    page,
    rows,
    first,
    sortBy,
    search,
    query,
    loading,
    loaded,
    failed,
    bindings,
    stateBindings,
    load,
    onPage,
    onSort,
    applySearch,
    resetSearch,
  }
}
