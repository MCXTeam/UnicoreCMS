import { isAxiosError } from 'axios'
import { SETUP_POLL_MS, SETUP_RESTART_POLL_MS, SETUP_WORKING_STATES } from '~/constants/updates'
import type { SetupDiscovery } from '~/types/updates'

export function useUpdateSetup(onConnected: () => void) {
  const { $api } = useNuxtApp()
  const { t } = useI18n()
  const discovery = ref<SetupDiscovery | null>(null)
  const busy = ref(false)
  const error = ref('')
  const showPterodactyl = ref(false)
  let timer: ReturnType<typeof setTimeout> | undefined
  let alive = true
  let controller: AbortController | undefined

  const working = computed(() => SETUP_WORKING_STATES.includes(discovery.value?.state ?? ''))
  const checks = computed(() =>
    Object.entries(discovery.value?.checks ?? {})
      .filter(([key]) => !showPterodactyl.value || key !== 'docker')
      .map(([key, passed]) => ({ key, passed: passed as boolean | null | undefined })),
  )

  async function check() {
    if (busy.value) return
    if (timer) clearTimeout(timer)
    busy.value = true
    controller = new AbortController()
    try {
      const response = await $api.get<SetupDiscovery>('/admin/updates/setup', { signal: controller.signal })
      if (!alive) return
      discovery.value = response.data
      error.value = response.data.error ? t(`updates.error.${response.data.error}`) : ''
      if (response.data.state === 'ready') onConnected()
    } catch (failure) {
      if (alive && (!isAxiosError(failure) || failure.code !== 'ERR_CANCELED')) error.value = t('updates.setup.check_failed')
    } finally {
      if (alive) {
        busy.value = false
        if (working.value) timer = setTimeout(check, SETUP_POLL_MS)
      }
    }
  }

  async function connect() {
    busy.value = true
    error.value = ''
    try {
      await $api.post('/admin/updates/setup')
      if (alive && discovery.value) discovery.value.state = 'connecting'
    } catch {
      if (alive) error.value = t('updates.setup.connect_failed')
    } finally {
      if (alive) {
        busy.value = false
        timer = setTimeout(check, SETUP_POLL_MS)
      }
    }
  }

  function restarting() {
    if (discovery.value) discovery.value.state = 'starting'
    timer = setTimeout(check, SETUP_RESTART_POLL_MS)
  }

  onMounted(check)

  onBeforeUnmount(() => {
    alive = false
    if (timer) clearTimeout(timer)
    controller?.abort()
  })

  return { discovery, busy, error, showPterodactyl, working, checks, check, connect, restarting }
}
