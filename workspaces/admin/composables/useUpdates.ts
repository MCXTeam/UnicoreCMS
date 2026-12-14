import { isAxiosError } from 'axios'
import { UPDATE_PENDING_JOB_STATES, UPDATE_POLL_ACTIVE_MS, UPDATE_POLL_IDLE_MS } from '~/constants/updates'
import type { AdoptionPreview, UpdateRelease, UpdateStatus } from '~/types/updates'
import { isCanceled } from '~/utils/http'
import { hasOutstandingOperation, isEditableOperation, isSetupPending } from '~/utils/updates'

export type UpdatesState = ReturnType<typeof useUpdates>

export function useUpdates() {
  const { $api } = useNuxtApp()
  const { t } = useI18n()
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
  const pending = computed(() => status.value.jobs.some((job) => UPDATE_PENDING_JOB_STATES.includes(job.state)))
  const setupPending = computed(() => isSetupPending(status.value.setup))
  const blocked = computed(() => busy.value || pending.value || setupPending.value)
  const editable = computed(() => isEditableOperation(operation.value))
  const outstanding = computed(() => hasOutstandingOperation(operation.value))

  const message = (key: string) => {
    const value = t(key)

    return value === key ? t('updates.operation_failed') : value
  }

  async function load() {
    if (!alive) return
    controller?.abort()
    const requestController = (controller = new AbortController())
    try {
      const response = await $api.get<UpdateStatus>('/admin/updates', { signal: requestController.signal })
      if (!alive || controller !== requestController) return
      status.value = response.data
      const last = [...(status.value.jobs || [])].sort((a, b) => b.createdAt.localeCompare(a.createdAt))[0]
      if (last?.action === 'adopt' && last.state === 'completed' && last.result && 'fingerprint' in last.result)
        adoption.value = last.result
      error.value = last?.state === 'failed' ? message(`updates.error.${last.error}`) : ''
    } catch (failure) {
      if (alive && controller === requestController && !isCanceled(failure)) {
        error.value = t('updates.runner_unavailable')
      }
    } finally {
      if (alive && controller === requestController) {
        loading.value = false
        timer = setTimeout(load, pending.value ? UPDATE_POLL_ACTIVE_MS : UPDATE_POLL_IDLE_MS)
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
      releases.value = (await $api.get<UpdateRelease[]>('/admin/updates/releases')).data
      error.value = ''
    } catch {
      error.value = t('updates.release_error')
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
      error.value = typeof key === 'string' ? message(key) : t('updates.operation_failed')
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

  return {
    status,
    releases,
    operation,
    pending,
    loading,
    busy,
    error,
    adoption,
    blocked,
    editable,
    outstanding,
    setupPending,
    refresh,
    discover,
    action,
    message,
  }
}
