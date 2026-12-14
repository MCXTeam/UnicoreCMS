import type { AttentionSignal } from 'unicore-common/dashboard'
import { ATTENTION_REFRESH_MS } from '~/constants/attention'
import { HTTP_STATUS } from '~/constants/http'
import { useAuthStore } from '~/stores/auth'
import { attentionCounters, buildAttentionItems } from '~/utils/attention'

let generation = 0

function useAttentionSignals() {
  return useState<AttentionSignal[]>('attention-signals', () => [])
}

export function useAttention() {
  const { $api } = useNuxtApp()
  const { t } = useI18n()
  const signals = useAttentionSignals()

  const items = computed(() => buildAttentionItems(signals.value, t))
  const counters = computed(() => attentionCounters(items.value))

  async function refresh() {
    const current = ++generation

    try {
      const { data } = await $api.get<AttentionSignal[]>('/admin/dashboard/attention', { silent: true })

      if (current === generation) signals.value = Array.isArray(data) ? data : []
    } catch (error: any) {
      if (current === generation && error?.response?.status === HTTP_STATUS.notFound) signals.value = []
    }
  }

  return { items, counters, refresh }
}

export function useAttentionPolling() {
  const auth = useAuthStore()
  const signals = useAttentionSignals()
  const { refresh } = useAttention()
  const visibility = useDocumentVisibility()
  const active = computed(() => auth.loggedIn && visibility.value === 'visible')
  const timer = useIntervalFn(refresh, ATTENTION_REFRESH_MS, { immediate: false })

  watch(
    active,
    (on) => {
      if (on) {
        refresh()
        timer.resume()
        return
      }

      timer.pause()
    },
    { immediate: true },
  )

  watch(
    () => auth.loggedIn,
    (loggedIn) => {
      if (!loggedIn) signals.value = []
    },
  )
}
