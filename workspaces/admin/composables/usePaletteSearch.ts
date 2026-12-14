import type { Ref } from 'vue'
import { useAuthStore } from '~/stores/auth'
import { useNavigation } from '~/composables/useNavigation'
import { PALETTE_DEBOUNCE_MS, PALETTE_RESULT_LIMIT } from '~/constants/search'

export interface PaletteItem {
  key: string
  label: string
  meta?: string
  icon?: string
  skin?: Record<string, unknown> | null
  to: string
}

export interface PaletteGroup {
  id: string
  title: string
  items: PaletteItem[]
}

interface Source {
  id: string
  title: string
  permission: string
  load: (query: string) => Promise<PaletteItem[]>
}

export function usePaletteSearch(query: Ref<string>) {
  const { $api } = useNuxtApp()
  const { t } = useI18n()
  const auth = useAuthStore()
  const navigation = useNavigation()
  const remote = ref<PaletteGroup[]>([])
  const loading = ref(false)
  let generation = 0

  const sources: Source[] = [
    {
      id: 'users',
      title: 'admin.menu_users',
      permission: 'panel.users.read',
      load: (search) =>
        $api
          .get('/users', { params: { search, page: 1, limit: PALETTE_RESULT_LIMIT } })
          .then(({ data }: any) =>
            (data.data || []).map((user: any) => ({ key: `user-${user.uuid}`, label: user.username, meta: user.email, skin: user.skin ?? null, to: `/users/${user.uuid}` })),
          ),
    },
    {
      id: 'products',
      title: 'admin.menu_catalog',
      permission: 'panel.store.read',
      load: (search) =>
        $api
          .get('/store/products', { params: { search, page: 1, limit: PALETTE_RESULT_LIMIT } })
          .then(({ data }: any) =>
            (data.data || []).map((product: any) => ({ key: `product-${product.id}`, label: product.name, meta: `ID ${product.id}`, icon: 'pi pi-shopping-cart', to: `/store/products?edit=${product.id}` })),
          ),
    },
  ]

  const sections = computed<PaletteGroup[]>(() => {
    const needle = query.value.trim().toLowerCase()
    const items = navigation.value
      .flatMap((group) => group.items)
      .map((item) => ({ key: `section-${item.to}`, label: t(item.label), icon: item.icon, to: item.to }))
      .filter((item) => !needle || item.label.toLowerCase().includes(needle))

    return items.length ? [{ id: 'sections', title: t('admin.search_sections'), items: needle ? items : items.slice(0, PALETTE_RESULT_LIMIT) }] : []
  })

  const search = useDebounceFn(async (value: string) => {
    const current = ++generation
    const allowed = sources.filter((source) => auth.has(source.permission))

    if (!value || !allowed.length) {
      remote.value = []
      loading.value = false
      return
    }

    loading.value = true
    const results = await Promise.all(
      allowed.map((source) =>
        source
          .load(value)
          .then((items) => ({ id: source.id, title: t(source.title), items }))
          .catch(() => ({ id: source.id, title: t(source.title), items: [] })),
      ),
    )

    if (current !== generation) return
    remote.value = results.filter((group) => group.items.length)
    loading.value = false
  }, PALETTE_DEBOUNCE_MS)

  watch(query, (value) => search(value.trim()))

  const groups = computed(() => [...remote.value, ...sections.value])

  return { groups, loading }
}
