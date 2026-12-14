import { isAxiosError } from 'axios'

interface UpdateOperation {
  id: string
  state: string
  createdAt: string
  manifest?: { version: string }
  changes?: { path: string; kind: string; resolved: boolean }[]
  artifacts?: { part: string; accepted: boolean }[]
  extensions?: { id: string; name: string; requires: string }[]
  disabled?: string[]
  errors?: string[]
  failure?: string
  recoverable: boolean
  planHash?: string
}

interface AdoptionPreview {
  fingerprint: string
  changes: string[]
  matching: number
  total: number
}

interface UpdateJob {
  action: string
  createdAt: string
  state: string
  result?: AdoptionPreview | { adopted: true } | { id: string; state: string }
  error?: string
}

interface UpdateStatus {
  configured: boolean
  setup?: { state: string } | null
  installation: { components: Record<string, { version: string }> } | null
  operations: UpdateOperation[]
  jobs: UpdateJob[]
}

interface UpdateRelease {
  id: string
  name: string
  notes: string
}

export function useUpdates() {
  const { $api, $t } = useNuxtApp()
  const status = ref<UpdateStatus>({ configured: false, installation: null, operations: [], jobs: [] })
  const releases = ref<UpdateRelease[]>([])
  const loading = ref(false)
  const busy = ref(false)
  const error = ref('')
  const adoption = ref<AdoptionPreview | null>(null)
  let alive = false
  let timer: ReturnType<typeof setTimeout> | undefined
  let controller: AbortController | undefined
  const operation = computed(() => status.value.operations[0] ?? null)
  const pending = computed(() => status.value.jobs.some((j) => ['queued', 'running'].includes(j.state)))
  const message = (key: string) => {
    const value = $t(key)
    return value === key ? $t('updates.operation_failed') : value
  }
  async function load() {
    if (!alive) return
    controller?.abort()
    const requestController = (controller = new AbortController())
    try {
      const response = await $api.get<UpdateStatus>('/admin/updates', { signal: requestController.signal })
      if (!alive || controller !== requestController) return
      status.value = response.data
      const jobs = [...(status.value.jobs || [])].sort((a, b) => b.createdAt.localeCompare(a.createdAt))
      const last = jobs[0]
      if (last?.action === 'adopt' && last.state === 'completed' && last.result && 'fingerprint' in last.result) {
        adoption.value = last.result
      }
      error.value = last?.state === 'failed' ? message(`updates.error.${last.error}`) : ''
    } catch (failure) {
      if (alive && controller === requestController && (!isAxiosError(failure) || failure.code !== 'ERR_CANCELED')) {
        error.value = $t('updates.runner_unavailable')
      }
    } finally {
      if (alive && controller === requestController) {
        loading.value = false
        timer = setTimeout(load, pending.value ? 1000 : 5000)
      }
    }
  }
  async function refresh() {
    if (timer) clearTimeout(timer)
    loading.value = true
    await load()
  }
  async function discover() {
    busy.value = true
    try {
      const response = await $api.get<UpdateRelease[]>('/admin/updates/releases')
      releases.value = response.data
      error.value = ''
    } catch {
      error.value = $t('updates.release_error')
    } finally {
      busy.value = false
    }
  }
  async function action(name: string, input: Record<string, unknown>) {
    if (busy.value || pending.value) return false
    busy.value = true
    error.value = ''
    try {
      await $api.post(`/admin/updates/${name}`, input)
      await refresh()
      return true
    } catch (failure) {
      const key = isAxiosError<{ message?: unknown }>(failure) ? failure.response?.data?.message : undefined
      error.value = typeof key === 'string' ? message(key) : $t('updates.operation_failed')
      return false
    } finally {
      busy.value = false
    }
  }
  onMounted(() => {
    alive = true
    void refresh()
  })
  onBeforeUnmount(() => {
    alive = false
    if (timer) clearTimeout(timer)
    controller?.abort()
  })
  return { status, releases, operation, pending, loading, busy, error, adoption, refresh, discover, action, message }
}
