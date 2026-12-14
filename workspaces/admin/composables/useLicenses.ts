import type { ActivationPayload, ActivationResult, LicenseEntry, LicensesResponse, TransferResult } from '~/types/licenses'
import { licenseErrorKey } from '~/utils/licenses'

export function useLicenses() {
  const { $api } = useNuxtApp()
  const { t } = useI18n()
  const entries = ref<LicenseEntry[]>([])
  const configured = ref(false)
  const loading = ref(true)
  const loaded = ref(false)
  const pending = ref(false)
  const error = ref('')

  const failure = (value: unknown) => {
    error.value = t(licenseErrorKey(value))
  }

  async function load() {
    loading.value = true
    error.value = ''
    try {
      const { data } = await $api.get<LicensesResponse>('/admin/licenses')
      configured.value = data.configured
      entries.value = data.entries
      loaded.value = true
    } catch (value) {
      failure(value)
    } finally {
      loading.value = false
    }
  }

  async function checkNow() {
    loading.value = true
    error.value = ''
    try {
      await $api.post('/admin/licenses/refresh')
    } catch (value) {
      failure(value)
      loading.value = false
      return
    }
    await load()
  }

  async function submit<T>(request: () => Promise<{ data: T }>): Promise<T | null> {
    if (pending.value) return null
    pending.value = true
    error.value = ''
    try {
      const { data } = await request()
      void load()
      return data
    } catch (value) {
      failure(value)
      return null
    } finally {
      pending.value = false
    }
  }

  const activate = (body: ActivationPayload) => submit(() => $api.post<ActivationResult>('/admin/licenses/activate', body))

  const transfer = (entry: LicenseEntry, targetOrigin: string) =>
    submit(() => $api.post<TransferResult>('/admin/licenses/transfer', { kind: entry.kind, id: entry.id, targetOrigin }))

  const clearError = () => {
    error.value = ''
  }

  return { entries, configured, loading, loaded, pending, error, load, checkNow, activate, transfer, clearError }
}
