import type { WebhookDraft, WebhookKind, WebhookRow } from '~/types/system'
import { useLoadState } from '~/composables/useLoadState'

export function useWebhooks(search?: Ref<string>) {
  const { $api } = useNuxtApp()
  const notify = useNotify()
  const { t } = useI18n()
  const webhooks = ref<WebhookRow[]>([])
  const kinds = ref<WebhookKind[]>([])
  const saving = ref(false)
  const { loading, loaded, failed, run, bindings } = useLoadState()

  const load = () =>
    run(
      async () => ({
        kinds: (await $api.get<WebhookKind[]>('/admin/webhooks-list')).data,
        webhooks: (await $api.get<WebhookRow[]>('/admin/webhooks')).data,
      }),
      (result) => {
        kinds.value = result.kinds
        webhooks.value = result.webhooks
      },
    )

  const stateBindings = bindings({ retry: load, search })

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

  return { webhooks, kinds, loading, saving, loaded, failed, stateBindings, load, save }
}
