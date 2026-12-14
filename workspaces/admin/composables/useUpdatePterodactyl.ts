import { PTERODACTYL_ERROR_PREFIX } from '~/constants/updates'
import type { PterodactylPlan } from '~/types/updates'

type PterodactylAction = 'inspect' | 'apply'

export function useUpdatePterodactyl(onRestarting: () => void) {
  const { $api } = useNuxtApp()
  const { t } = useI18n()
  const form = reactive({ url: '', server: '', token: '' })
  const plan = ref<PterodactylPlan | null>(null)
  const confirmed = ref(false)
  const busy = ref(false)
  const error = ref('')
  const restarting = ref(false)
  let alive = true
  let controller: AbortController | undefined

  function invalidate() {
    plan.value = null
    confirmed.value = false
    error.value = ''
  }

  async function request(action: PterodactylAction) {
    if (busy.value) return
    if (action === 'inspect') {
      plan.value = null
      confirmed.value = false
    }
    busy.value = true
    error.value = ''
    controller = new AbortController()
    try {
      const response = await $api.post(
        '/admin/updates/setup/pterodactyl',
        { action, ...form, fingerprint: plan.value?.fingerprint },
        { signal: controller.signal },
      )
      if (!alive) return
      if (action === 'inspect') {
        plan.value = response.data
      } else {
        form.token = ''
        restarting.value = true
        onRestarting()
      }
    } catch (failure) {
      const code = (failure as { code?: string }).code
      if (alive && code !== 'ERR_CANCELED') {
        const key = (failure as { response?: { data?: { message?: unknown } } }).response?.data?.message
        error.value = t(typeof key === 'string' && key.startsWith(PTERODACTYL_ERROR_PREFIX) ? key : 'updates.ptero.failed')
      }
    } finally {
      if (alive) busy.value = false
    }
  }

  const inspect = () => request('inspect')

  const apply = async () => {
    if (confirmed.value && plan.value?.allowed) await request('apply')
  }

  onBeforeUnmount(() => {
    alive = false
    form.token = ''
    controller?.abort()
  })

  return { form, plan, confirmed, busy, error, restarting, invalidate, inspect, apply }
}
