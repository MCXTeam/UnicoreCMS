import type { ServerRow } from '~/types/servers'

export function useServersList() {
  const { $api } = useNuxtApp()
  const notify = useNotify()
  const servers = ref<ServerRow[]>([]) as Ref<ServerRow[]>
  const loading = ref(false)
  const loaded = ref(false)
  let generation = 0

  async function load() {
    const current = ++generation
    loading.value = true

    try {
      const { data } = await $api.get<ServerRow[]>('/servers')

      if (current !== generation) return
      servers.value = data
      loaded.value = true
    } catch (error) {
      if (current === generation) notify.error(error)
    } finally {
      if (current === generation) loading.value = false
    }
  }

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

  return { servers, loading, loaded, load, reorder, remove }
}
