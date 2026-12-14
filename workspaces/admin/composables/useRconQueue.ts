import type { RconQueueItem } from '~/types/servers'

export function useRconQueue(serverId: () => string | null) {
  const { $api } = useNuxtApp()
  const { t } = useI18n()
  const notify = useNotify()
  const items = ref<RconQueueItem[]>([]) as Ref<RconQueueItem[]>
  const loading = ref(false)
  const retrying = ref(false)

  async function load() {
    const id = serverId()

    if (!id) return

    loading.value = true

    try {
      items.value = (await $api.get<RconQueueItem[]>(`/rcon/${id}/queue`)).data
    } catch (error) {
      items.value = []
      notify.error(error)
    } finally {
      loading.value = false
    }
  }

  async function retryFailed() {
    const id = serverId()

    if (!id) return

    retrying.value = true

    try {
      await $api.post(`/rcon/${id}/retry`)
      notify.success(t('admin.rcon_requeued'))
      await load()
    } catch (error) {
      notify.error(error, 'admin.rcon_requeue_failed')
    } finally {
      retrying.value = false
    }
  }

  return { items, loading, retrying, load, retryFailed }
}
