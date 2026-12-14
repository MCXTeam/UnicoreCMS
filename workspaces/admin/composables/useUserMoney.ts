import type { UserMoneyRow } from '~/types/users'

const BALANCE_ENDPOINT = '/cabinet/money/admin'
const VIRTUAL_BALANCE_ENDPOINT = '/cabinet/votes/admin'
const REAL_BALANCE_TYPE = 0
const INGAME_BALANCE_TYPE = 1

export function useUserMoney(uuid: Ref<string>, refreshUser: () => Promise<unknown>) {
  const { $api } = useNuxtApp()
  const notify = useNotify()
  const { t } = useI18n()
  const rows = ref<UserMoneyRow[]>([])
  const loading = ref(false)
  const saving = ref(false)

  async function load() {
    loading.value = true
    try {
      rows.value = (await $api.get<UserMoneyRow[]>(`${BALANCE_ENDPOINT}/${uuid.value}`)).data
    } catch (error) {
      notify.error(error)
    } finally {
      loading.value = false
    }
  }

  async function saveServer(serverId: string) {
    loading.value = true
    try {
      await $api.patch(BALANCE_ENDPOINT, {
        type: INGAME_BALANCE_TYPE,
        uuid: uuid.value,
        server: serverId,
        amount: rows.value.find((row) => row.server.id === serverId)?.money,
      })
      await load()
    } catch (error) {
      notify.error(error)
    } finally {
      loading.value = false
    }
  }

  async function saveBalance(url: string, body: Record<string, unknown>) {
    saving.value = true
    try {
      await $api.patch(url, { ...body, uuid: uuid.value })
      await refreshUser()
      notify.success(t('admin.balance_updated'))
    } catch (error) {
      notify.error(error)
    } finally {
      saving.value = false
    }
  }

  const saveReal = (amount: number) => saveBalance(BALANCE_ENDPOINT, { type: REAL_BALANCE_TYPE, amount })

  const saveVirtual = (amount: number) => saveBalance(VIRTUAL_BALANCE_ENDPOINT, { amount })

  return { rows, loading, saving, load, saveServer, saveReal, saveVirtual }
}
