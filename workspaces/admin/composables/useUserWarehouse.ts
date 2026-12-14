import { USER_STOCK } from '~/constants/users'
import type { EntityId, StockKind, UserServer, WarehouseItem } from '~/types/users'

export function useUserWarehouse(uuid: Ref<string>) {
  const { $api } = useNuxtApp()
  const notify = useNotify()
  const { t } = useI18n()
  const server = ref<UserServer | null>(null)
  const items = ref<WarehouseItem[]>([])
  const loading = ref(false)
  let generation = 0

  async function load() {
    const current = ++generation
    const serverId = server.value?.id

    if (!serverId) {
      items.value = []
      loading.value = false
      return
    }

    loading.value = true
    try {
      const { data } = await $api.get<WarehouseItem[]>(`/store/warehouse/admin/${uuid.value}/${serverId}`)
      if (current === generation) items.value = data
    } catch (error) {
      if (current === generation) notify.error(error)
    } finally {
      if (current === generation) loading.value = false
    }
  }

  function select(next: UserServer | null) {
    server.value = next
    items.value = []
    return load()
  }

  async function give(kind: StockKind, body: Record<string, unknown>) {
    loading.value = true
    try {
      await $api.post(USER_STOCK[kind].giveUrl, { ...body, user_uuid: uuid.value })
      notify.success(t(USER_STOCK[kind].givenKey))
    } catch (error) {
      loading.value = false
      notify.error(error)
      return false
    }
    await load()
    return true
  }

  async function remove(id: EntityId) {
    loading.value = true
    try {
      await $api.delete(`/store/warehouse/admin/${id}`)
      notify.success(t('admin.user_warehouse_item_deleted'))
    } catch (error) {
      notify.error(error)
    }
    await load()
  }

  return { server, items, loading, load, select, give, remove }
}
