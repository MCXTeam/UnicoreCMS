import type { LoadStateHandlers } from '~/types/ui'

export function useLoadState(initialLoading = false) {
  const notify = useNotify()
  const loading = ref(initialLoading)
  const loaded = ref(false)
  const failed = ref(false)
  const query = ref('')
  let generation = 0

  async function run<T>(request: () => Promise<T>, apply: (result: T) => void): Promise<void> {
    const current = ++generation
    loading.value = true
    failed.value = false

    try {
      const result = await request()

      if (current !== generation) return
      apply(result)
      loaded.value = true
    } catch (error) {
      if (current === generation) {
        failed.value = true
        notify.error(error)
      }
    } finally {
      if (current === generation) loading.value = false
    }
  }

  function bindings({ retry, reset, search }: LoadStateHandlers) {
    const onReset = reset ?? (search ? () => void (search.value = '') : undefined)

    return computed(() => ({
      loading: loading.value,
      loaded: loaded.value,
      failed: failed.value,
      query: search ? search.value : query.value,
      onRetry: retry,
      onReset,
    }))
  }

  return { loading, loaded, failed, query, run, bindings }
}
