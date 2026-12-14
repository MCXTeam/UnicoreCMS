import type { Ref } from 'vue'
import { useNavigation } from '~/composables/useNavigation'
import { PALETTE_DEBOUNCE_MS, PALETTE_RESULT_LIMIT, PALETTE_SOURCES } from '~/constants/search'
import type { PaletteGroup, PaletteItem, PaletteSourceDefinition } from '~/types/search'
import { filterPaletteItems, toPaletteItem } from '~/utils/search'

export function usePaletteSearch(query: Ref<string>, open: Ref<boolean>) {
  const { $api } = useNuxtApp()
  const { t } = useI18n()
  const navigation = useNavigation()
  const remote = ref<PaletteGroup[]>([])
  const loading = ref(false)
  let generation = 0
  let catalogs = new Map<string, Promise<PaletteItem[]>>()

  const pages = computed(() => new Map(navigation.value.flatMap((group) => group.items).map((item) => [item.to, item])))

  async function request(source: PaletteSourceDefinition, params?: Record<string, string | number>) {
    const { data } = await $api.get(source.url ?? source.path, { params: { ...source.params, ...params } })
    const icon = pages.value.get(source.path)?.icon

    return source.rows(data).map((row) => toPaletteItem(source, row, icon))
  }

  function catalogOf(source: PaletteSourceDefinition) {
    const cached = catalogs.get(source.id)

    if (cached) return cached

    const pending = request(source).catch((error) => {
      catalogs.delete(source.id)
      throw error
    })

    catalogs.set(source.id, pending)

    return pending
  }

  async function itemsOf(source: PaletteSourceDefinition, search: string) {
    if (source.mode === 'remote') return request(source, { search, page: 1, limit: PALETTE_RESULT_LIMIT })

    return filterPaletteItems(await catalogOf(source), search, PALETTE_RESULT_LIMIT)
  }

  const sections = computed<PaletteGroup[]>(() => {
    const needle = query.value.trim().toLowerCase()
    const items = [...pages.value.values()]
      .map((item) => ({ key: `section-${item.to}`, label: t(item.label), icon: item.icon, to: item.to }))
      .filter((item) => !needle || item.label.toLowerCase().includes(needle))

    return items.length
      ? [{ id: 'sections', title: t('admin.search_sections'), items: needle ? items : items.slice(0, PALETTE_RESULT_LIMIT) }]
      : []
  })

  const search = useDebounceFn(async (value: string) => {
    const current = ++generation
    const allowed = PALETTE_SOURCES.flatMap((source) => {
      const page = pages.value.get(source.path)

      return page ? [{ source, title: t(page.label) }] : []
    })

    if (!value || !allowed.length) {
      remote.value = []
      loading.value = false
      return
    }

    loading.value = true
    const results = await Promise.all(
      allowed.map(({ source, title }) =>
        itemsOf(source, value)
          .then((items) => ({ id: source.id, title, items }))
          .catch(() => ({ id: source.id, title, items: [] })),
      ),
    )

    if (current !== generation) return
    remote.value = results.filter((group) => group.items.length)
    loading.value = false
  }, PALETTE_DEBOUNCE_MS)

  watch(query, (value) => search(value.trim()))

  watch(open, () => {
    catalogs = new Map()
  })

  const groups = computed(() => [...remote.value, ...sections.value])

  return { groups, loading }
}
