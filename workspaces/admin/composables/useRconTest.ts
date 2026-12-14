import { blankRconTest } from '~/constants/servers'
import type { RconTestState } from '~/types/servers'

export function useRconTest(serverId: () => string | null) {
  const { $api } = useNuxtApp()
  const { t } = useI18n()
  const state = ref<RconTestState>(blankRconTest())

  function reset() {
    state.value = blankRconTest()
  }

  function invalidate() {
    state.value.ok = null
  }

  async function run() {
    const id = serverId()

    if (!id) {
      state.value = { loading: false, ok: false, message: t('admin.rcon_save_first') }
      return
    }

    state.value = { loading: true, ok: null, message: null }

    try {
      const { data } = await $api.post<{ ok: boolean; error?: string }>(`/rcon/${id}/test`)
      state.value = { loading: false, ok: data.ok, message: data.ok ? t('admin.rcon_ok') : data.error || t('admin.rcon_error') }
    } catch {
      state.value = { loading: false, ok: false, message: t('admin.rcon_error') }
    }
  }

  return { state, reset, invalidate, run }
}
