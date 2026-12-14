import { USER_GRANTS } from '~/constants/users'
import type { EntityId, UserGrantKind } from '~/types/users'

export function useUserGrants<T>(kind: UserGrantKind, uuid: Ref<string>) {
  const { $api } = useNuxtApp()
  const notify = useNotify()
  const { t } = useI18n()
  const endpoints = USER_GRANTS[kind]
  const items = ref<T[]>([]) as Ref<T[]>
  const loading = ref(false)

  async function load() {
    loading.value = true
    try {
      items.value = (await $api.get<T[]>(endpoints.list(uuid.value))).data
    } catch (error) {
      notify.error(error)
    } finally {
      loading.value = false
    }
  }

  async function give(body: Record<string, unknown>) {
    loading.value = true
    try {
      await $api.post(`${endpoints.base}/give`, { ...body, user_uuid: uuid.value })
      notify.success(t(endpoints.givenKey))
      await load()
      return true
    } catch (error) {
      loading.value = false
      notify.error(error)
      return false
    }
  }

  async function revoke(id: EntityId) {
    loading.value = true
    try {
      await $api.delete(`${endpoints.base}/${id}`)
      notify.success(t(endpoints.revokedKey))
    } catch (error) {
      notify.error(error)
    }
    await load()
  }

  return { items, loading, load, give, revoke }
}
