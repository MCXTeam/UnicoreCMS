import type { ApiKeyDraft, ApiKeyRow, ServerOption } from '~/types/system'

export function useApiKeys() {
  const { $api } = useNuxtApp()
  const notify = useNotify()
  const { t } = useI18n()
  const keys = ref<ApiKeyRow[]>([])
  const servers = ref<ServerOption[]>([])
  const loading = ref(false)
  const saving = ref(false)
  const loaded = ref(false)

  async function load() {
    loading.value = true
    try {
      servers.value = (await $api.get('/servers')).data
      keys.value = (await $api.get('/admin/api')).data
      loaded.value = true
    } catch (error) {
      notify.error(error)
    } finally {
      loading.value = false
    }
  }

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

  return { keys, servers, loading, saving, loaded, load, create, update, remove }
}
