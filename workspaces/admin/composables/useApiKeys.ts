import type { ApiKeyDraft, ApiKeyRow, ServerOption } from '~/types/system'
import { useLoadState } from '~/composables/useLoadState'

export function useApiKeys() {
  const { $api } = useNuxtApp()
  const notify = useNotify()
  const { t } = useI18n()
  const keys = ref<ApiKeyRow[]>([])
  const servers = ref<ServerOption[]>([])
  const saving = ref(false)
  const { loading, loaded, failed, run, bindings } = useLoadState()

  const load = () =>
    run(
      async () => ({
        servers: (await $api.get<ServerOption[]>('/servers')).data,
        keys: (await $api.get<ApiKeyRow[]>('/admin/api')).data,
      }),
      (result) => {
        servers.value = result.servers
        keys.value = result.keys
      },
    )

  const stateBindings = bindings({ retry: load })

  async function create(draft: ApiKeyDraft) {
    saving.value = true
    try {
      const { hint, secret, ...payload } = draft
      const { data } = await $api.post('/admin/api', payload)
      notify.success(t('admin.api_created'))
      void load()
      return data.key as string
    } catch (error) {
      notify.error(error, 'admin.invalid_data')
      return null
    } finally {
      saving.value = false
    }
  }

  async function update(draft: ApiKeyDraft) {
    saving.value = true
    try {
      const { hint, secret, ...payload } = draft
      await $api.patch(`/admin/api/${secret}`, payload)
      notify.success(t('admin.api_updated'))
      void load()
      return true
    } catch (error) {
      notify.error(error, 'admin.invalid_data')
      return false
    } finally {
      saving.value = false
    }
  }

  async function remove(secret: string) {
    try {
      await $api.delete(`/admin/api/${secret}`)
      notify.success(t('admin.api_deleted'))
    } catch (error) {
      notify.error(error)
    }
    await load()
  }

  return { keys, servers, loading, saving, loaded, failed, stateBindings, load, create, update, remove }
}
