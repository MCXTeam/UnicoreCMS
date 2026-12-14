export function useRemoteList<T>(url: string) {
  const { $api } = useNuxtApp()
  const notify = useNotify()
  const items = ref<T[]>([]) as Ref<T[]>
  const loading = ref(true)
  const loaded = ref(false)

  async function load() {
    loading.value = true
    try {
      items.value = (await $api.get(url)).data
      loaded.value = true
    } catch (error) {
      notify.error(error)
    } finally {
      loading.value = false
    }
  }

  return { items, loading, loaded, load }
}
