import { useLoadState } from '~/composables/useLoadState'

export function useRemoteList<T>(url: string, search?: Ref<string>) {
  const { $api } = useNuxtApp()
  const items = ref<T[]>([]) as Ref<T[]>
  const { loading, loaded, failed, run, bindings } = useLoadState(true)

  const load = () =>
    run(
      () => $api.get<T[]>(url),
      (response) => {
        items.value = response.data
      },
    )

  const stateBindings = bindings({ retry: load, search })

  return { items, loading, loaded, failed, stateBindings, load }
}
