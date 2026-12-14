import type { Ref } from 'vue'

export function useQueryAction(key: string, handler: (value: string) => unknown, ready: Ref<boolean> = ref(true)) {
  const route = useRoute()
  const notify = useNotify()
  const { t } = useI18n()

  async function consume() {
    const raw = route.query[key]
    const value = Array.isArray(raw) ? raw[0] : raw

    if (!value || !ready.value) return

    await navigateTo({ query: { ...route.query, [key]: undefined } }, { replace: true })

    try {
      if ((await handler(value)) === false) notify.warn(t('admin.link_target_missing'))
    } catch (error) {
      notify.error(error)
    }
  }

  watch([() => route.query[key], ready], consume)
  onMounted(consume)
}
