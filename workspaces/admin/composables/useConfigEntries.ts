import type { ConfigEntry } from '~/types/system'

interface ConfigRow extends ConfigEntry {
  key: string
}

export function useConfigEntries() {
  const { $api } = useNuxtApp()
  const notify = useNotify()
  const { t } = useI18n()
  const entries = ref<ConfigRow[]>([])
  const loading = ref(false)
  const saving = ref(false)
  const failed = ref(false)

  async function load() {
    loading.value = true
    failed.value = false
    try {
      const [rows, catalog] = await Promise.all([$api.get('/config'), $api.get('/config/settings')])
      const known = new Set<string>(catalog.data.fields.map((field: { key: string }) => field.key))
      entries.value = rows.data.filter((row: ConfigRow) => !known.has(row.key))
    } catch {
      failed.value = true
    } finally {
      loading.value = false
    }
  }

  async function save(entry: ConfigEntry, creating: boolean) {
    saving.value = true
    try {
      if (creating) await $api.post('/config', entry)
      else await $api.patch('/config', entry)
      notify.success(t(creating ? 'admin.config_created' : 'admin.config_updated'))
    } catch (error) {
      notify.error(error, 'admin.invalid_data')
      return false
    } finally {
      saving.value = false
    }
    await load()
    return true
  }

  async function remove(key: string) {
    loading.value = true
    try {
      await $api.delete(`/config/${key}`)
      notify.success(t('admin.config_deleted'))
    } catch (error) {
      notify.error(error, 'settings.error.delete')
    } finally {
      loading.value = false
    }
    await load()
  }

  return { entries, loading, saving, failed, load, save, remove }
}
