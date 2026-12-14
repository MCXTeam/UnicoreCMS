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
  const loading = ref(false)
  const loaded = ref(false)
  const sources = Object.entries(options.lookups ?? {}) as [keyof L & string, string | LookupSource][]
  const lookups = Object.fromEntries(sources.map(([key]) => [key, ref([])])) as unknown as Lookups<L>
  let generation = 0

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

  async function load() {
    const current = ++generation
    loading.value = true
    try {
      const [list, ...fetched] = await Promise.all([
        $api.get(options.url).then((response: { data: T[] }) => response.data),
        ...sources.map(([, source]) => fetchLookup(source)),
      ])
      if (current !== generation) return
      items.value = list
      sources.forEach(([key], index) => {
        lookups[key].value = fetched[index] as L[typeof key]
      })
      loaded.value = true
    } catch (error) {
      if (current === generation) notify.error(error)
    } finally {
      if (current === generation) loading.value = false
    }
  }

  async function reorder(ordered: T[]) {
    loading.value = true
    try {
      await $api.post(`${options.url}/sort`, { items: ordered.map((row, priority) => ({ id: row.id, priority })) })
    } catch (error) {
      notify.error(error)
    }
    await load()
  }

  return { items, rows, search, searching, loading, loaded, lookups, load, reorder }
}
