import type { DataTablePageEvent, DataTableSortEvent } from 'primevue/datatable'
import { sortTransform } from '~/helpers'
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
  const notify = useNotify()
  const items = ref<T[]>([]) as Ref<T[]>
  const total = ref(0)
  const page = ref(1)
  const rows = ref(options.rows ?? DEFAULT_ROWS)
  const sortBy = ref(options.sortBy ?? '')
  const search = ref('')
  const loading = ref(false)
  const loaded = ref(false)
  let generation = 0

  async function load() {
    const current = ++generation
    loading.value = true

    try {
      const url = typeof options.url === 'function' ? options.url() : options.url
      const { data } = await $api.get<Paginated<T>>(url, {
        params: {
          page: page.value,
          limit: rows.value,
          search: search.value || undefined,
          sortBy: sortBy.value || undefined,
          ...options.params?.(),
        },
      })

      if (current !== generation) return
      items.value = data.data
      total.value = data.meta.totalItems
      loaded.value = true
    } catch (error) {
      if (current === generation) notify.error(error)
    } finally {
      if (current === generation) loading.value = false
    }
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

  return { items, total, page, rows, first, sortBy, search, loading, loaded, bindings, load, onPage, onSort, applySearch }
}
