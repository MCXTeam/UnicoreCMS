import type { WebhookDraft, WebhookKind, WebhookRow } from '~/types/system'

export function useWebhooks() {
  const { $api } = useNuxtApp()
  const notify = useNotify()
  const { t } = useI18n()
  const webhooks = ref<WebhookRow[]>([])
  const kinds = ref<WebhookKind[]>([])
  const loading = ref(false)
  const saving = ref(false)
  const loaded = ref(false)

  async function load() {
    loading.value = true
    try {
      kinds.value = (await $api.get('/admin/webhooks-list')).data
      webhooks.value = (await $api.get('/admin/webhooks')).data
      loaded.value = true
    } catch (error) {
      notify.error(error)
    } finally {
      loading.value = false
    }
  }

  async function save(draft: WebhookDraft, creating: boolean) {
    saving.value = true
    try {
      if (creating) {
        await $api.post('/admin/webhooks', draft)
        notify.success(t('admin.webhook_created'))
      } else {
        const { id, ...payload } = draft
        await $api.patch(`/admin/webhooks/${id}`, payload)
        notify.success(t('admin.webhook_updated'))
      }
    } catch (error) {
      notify.error(error, 'admin.invalid_data')
      return false
    } finally {
      saving.value = false
    }
    void load()
    return true
  }

  return { webhooks, kinds, loading, saving, loaded, load, save }
}
