import type { ServerOnlineEntry } from '~/types/servers'
import { useIoStore } from '~/stores/io'

export function useServerOnline() {
  const { $socket } = useNuxtApp()
  const io = useIoStore()
  const loaded = ref(false)

  const servers = computed<ServerOnlineEntry[]>(() => io.serversOnline?.servers ?? [])
  const entries = computed(() => new Map(servers.value.map((entry) => [entry.server.id, entry])))
  const totalOnline = computed<number | null>(() => io.serversOnline?.total?.online ?? null)

  function request() {
    $socket.emit('servers/online', {}, (response: unknown) => {
      io.setServersOnline(response)
      loaded.value = true
    })
  }

  onMounted(request)

  return { servers, entries, totalOnline, loaded }
}
