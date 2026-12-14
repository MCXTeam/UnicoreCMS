import type { ServerRow } from '~/types/servers'
import { useLoadState } from '~/composables/useLoadState'

export function useServersList() {
  const { $api } = useNuxtApp()
  const notify = useNotify()
  const servers = ref<ServerRow[]>([]) as Ref<ServerRow[]>
  const { loading, loaded, failed, run, bindings } = useLoadState()

  const load = () =>
    run(
      () => $api.get<ServerRow[]>('/servers'),
      ({ data }) => {
        servers.value = data
      },
    )

  async function reorder(next: ServerRow[]) {
    const previous = servers.value
    servers.value = next

    try {
      await $api.post('/servers/sort', sortPayload(next))
    } catch (error) {
      servers.value = previous
      notify.error(error)
    }
  }

  async function remove(id: string): Promise<boolean> {
    try {
      await $api.delete(`/servers/${id}`)
      return true
    } catch (error) {
      notify.error(error)
      return false
    } finally {
      await load()
    }
  }

  const stateBindings = bindings({ retry: load })

  return { servers, loading, loaded, failed, stateBindings, load, reorder, remove }
}
