import { useLoadState } from '~/composables/useLoadState'

interface LookupSource {
  url: string
  optional?: boolean
}

interface DonateRow {
  id: number
  name: string | null
}

interface DonateListOptions<L> {
  url: string
  lookups?: { [K in keyof L]: string | LookupSource }
}

type Lookups<L> = { [K in keyof L]: Ref<L[K]> }

export function useDonateList<T extends DonateRow, L extends Record<string, unknown[]> = Record<string, never>>(
  options: DonateListOptions<L>,
) {
  const { $api } = useNuxtApp()
  const notify = useNotify()
  const items = ref<T[]>([]) as Ref<T[]>
  const search = ref('')
  const { loading, loaded, failed, run, bindings } = useLoadState()
  const sources = Object.entries(options.lookups ?? {}) as [keyof L & string, string | LookupSource][]
  const lookups = Object.fromEntries(sources.map(([key]) => [key, ref([])])) as unknown as Lookups<L>

  const searching = computed(() => Boolean(search.value.trim()))

  const rows = computed(() => {
    const query = search.value.trim().toLowerCase()
    if (!query) return items.value
    return items.value.filter((row) => String(row.id) === query || (row.name ?? '').toLowerCase().includes(query))
  })

  function fetchLookup(source: string | LookupSource): Promise<unknown[]> {
    const { url, optional = false } = typeof source === 'string' ? { url: source } : source
    const request = $api.get(url, optional ? { silent: true } : undefined).then((response: { data: unknown[] }) => response.data)
    return optional ? request.catch(() => []) : request
  }

  const load = () =>
    run(
      () =>
        Promise.all([
          $api.get(options.url).then((response: { data: T[] }) => response.data),
          ...sources.map(([, source]) => fetchLookup(source)),
        ]),
      ([list, ...fetched]) => {
        items.value = list
        sources.forEach(([key], index) => {
          lookups[key].value = fetched[index] as L[typeof key]
        })
      },
    )

  async function reorder(ordered: T[]) {
    loading.value = true
    try {
      await $api.post(`${options.url}/sort`, { items: ordered.map((row, priority) => ({ id: row.id, priority })) })
    } catch (error) {
      notify.error(error)
    }
    await load()
  }

  const stateBindings = bindings({ retry: load, search })

  return { items, rows, search, searching, loading, loaded, failed, stateBindings, lookups, load, reorder }
}
