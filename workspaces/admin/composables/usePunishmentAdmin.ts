import { PUNISHMENT_PAGE_SIZE, PUNISHMENT_REFRESH_MS } from '~/constants/punishments'
import type {
  PunishmentFilters,
  PunishmentOptions,
  PunishmentPage,
  PunishmentRequestMethod,
  PunishmentScopeLike,
  PunishmentView,
} from '~/types/punishments'
import { isCanceled } from '~/utils/http'
import { kindLabelKey } from '~/utils/punishments'

const ADMIN_URL = '/punishments/admin'
const ACCOUNT_SCOPE = 'ACCOUNT'
const ALL_NATIVE_NETWORKS = '*'

function emptyOptions(): PunishmentOptions {
  return { groups: [], instances: [], providers: [], servers: [], serverInstances: [], scopes: [] }
}

function emptyPage(): PunishmentPage {
  return {
    data: [],
    counters: { active: 0, history: 0 },
    meta: { currentPage: 1, itemsPerPage: PUNISHMENT_PAGE_SIZE, totalItems: 0, totalPages: 0 },
  }
}

export function usePunishmentAdmin() {
  const { $api } = useNuxtApp()
  const { t } = useI18n()
  const loading = ref(false)
  const loaded = ref(false)
  const failed = ref(false)
  const error = ref('')
  const options = ref<PunishmentOptions>(emptyOptions())
  const result = ref<PunishmentPage>(emptyPage())
  const filters = reactive<PunishmentFilters>({
    tab: 'active',
    page: 1,
    search: '',
    category: '',
    scopeType: '',
    scopeId: '',
    subjectUuid: String(useRoute().query.subjectUuid || ''),
  })
  const selected = ref<PunishmentView | null>(null)
  let timer: ReturnType<typeof setTimeout> | undefined
  let controller: AbortController | undefined
  let mounted = false
  let generation = 0

  const api = <T = any>(method: PunishmentRequestMethod, path: string, body?: unknown): Promise<T> =>
    $api.request({ method, url: `${ADMIN_URL}${path}`, data: body }).then((response) => response.data)

  function scopeLabel(scope: PunishmentScopeLike): string {
    if (scope.nativeNetworkId) {
      const network = scope.nativeNetworkId === ALL_NATIVE_NETWORKS ? t('punishments.native_network_all') : scope.nativeNetworkId

      return t('punishments.native_network', { provider: scope.providerId ?? '', scope: network })
    }

    if (scope.name) return `${t(`punishments.scope_${scope.type}`)}: ${scope.name}`

    return t(scope.type === ACCOUNT_SCOPE ? 'punishments.account_scope' : 'punishments.project_scope')
  }

  const kindLabel = (kind: string) => t(kindLabelKey(kind))

  const serverName = (id: string) => options.value.servers.find((server) => server.id === id)?.name || id

  function instanceName(id: string): string {
    const instance = options.value.instances.find((row) => row.id === id)

    return instance?.displayName || `${serverName(instance?.serverId ?? '') || id} · ${instance?.instanceId?.slice(0, 8) || ''}`
  }

  async function load() {
    if (!mounted || document.visibilityState === 'hidden') return

    clearTimeout(timer)
    controller?.abort()
    controller = new AbortController()
    const current = ++generation
    loading.value = true
    failed.value = false

    try {
      const response = await $api.get<PunishmentPage>(ADMIN_URL, {
        signal: controller.signal,
        params: Object.fromEntries(Object.entries(filters).filter(([, value]) => value !== '')),
      })

      if (!mounted || current !== generation) return

      result.value = response.data
      error.value = ''
      loaded.value = true
    } catch (failure) {
      if (mounted && current === generation && !isCanceled(failure)) {
        error.value = t('punishments.load_error')
        failed.value = true
      }
    } finally {
      if (mounted && current === generation) {
        loading.value = false
        timer = setTimeout(load, PUNISHMENT_REFRESH_MS)
      }
    }
  }

  async function reload() {
    try {
      options.value = await api<PunishmentOptions>('get', '/options')
    } catch {
      error.value = t('punishments.load_error')
    }

    await load()
  }

  async function action<T = any>(method: PunishmentRequestMethod, path: string, body?: unknown): Promise<T> {
    try {
      const response = await api<T>(method, path, body)

      error.value = ''
      await reload()

      return response
    } catch (failure) {
      const message = (failure as { response?: { data?: { message?: unknown } } }).response?.data?.message

      error.value = typeof message === 'string' ? message : t('admin.invalid_data')

      throw failure
    }
  }

  watch(
    () => ({ ...filters }),
    () => {
      void load()
    },
    { deep: true },
  )

  onMounted(() => {
    mounted = true
    document.addEventListener('visibilitychange', load)
    window.addEventListener('online', load)
    void reload()
  })

  onBeforeUnmount(() => {
    mounted = false
    generation++
    clearTimeout(timer)
    controller?.abort()
    document.removeEventListener('visibilitychange', load)
    window.removeEventListener('online', load)
  })

  function select(view: PunishmentView | null) {
    selected.value = view
  }

  return {
    loading,
    loaded,
    failed,
    error,
    options,
    result,
    filters,
    selected,
    select,
    api,
    action,
    load,
    reload,
    scopeLabel,
    kindLabel,
    serverName,
    instanceName,
  }
}

export type PunishmentAdmin = ReturnType<typeof usePunishmentAdmin>
