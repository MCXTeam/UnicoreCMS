import { REBUILD_POLL_MS } from '~/constants'
import type { ThemeSide } from '~/constants/extensions'
import type { RebuildState } from '~/types/updates'

export function useRebuild(visible: Ref<boolean>, preset: Ref<ThemeSide[] | null>) {
  const { $api } = useNuxtApp()
  const notify = useNotify()
  const rebuild = ref<RebuildState>({ running: false, log: [] })
  const sides = ref<Record<ThemeSide, boolean>>({ client: true, admin: true })
  const starting = ref(false)
  let timer: ReturnType<typeof setTimeout> | undefined
  let disposed = false

  const chosen = computed(() => (Object.keys(sides.value) as ThemeSide[]).filter((side) => sides.value[side]))

  async function poll() {
    clearTimeout(timer)
    const state = await $api
      .get<RebuildState>('/admin/modules/rebuild')
      .then((response) => response.data)
      .catch(() => null)
    if (disposed) return
    if (state) rebuild.value = state
    if (rebuild.value.running || visible.value) timer = setTimeout(poll, REBUILD_POLL_MS)
  }

  async function send(request: () => Promise<{ data: RebuildState }>) {
    starting.value = true
    try {
      rebuild.value = (await request()).data
    } catch (error) {
      notify.error(error)
    } finally {
      starting.value = false
    }
    await poll()
  }

  const start = () => send(() => $api.post<RebuildState>('/admin/modules/rebuild', { sides: chosen.value }))
  const stop = () => send(() => $api.delete<RebuildState>('/admin/modules/rebuild'))

  watch(visible, (open) => {
    if (!open) return clearTimeout(timer)
    if (preset.value?.length) sides.value = { client: preset.value.includes('client'), admin: preset.value.includes('admin') }
    poll()
  })

  onMounted(() => {
    if (visible.value) poll()
  })

  onBeforeUnmount(() => {
    disposed = true
    clearTimeout(timer)
  })

  return { rebuild, sides, chosen, starting, start, stop }
}
