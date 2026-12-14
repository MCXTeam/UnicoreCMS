import type { WatchSource } from 'vue'

export function useSelection<T>(source: WatchSource<unknown>) {
  const selected = ref<T[]>([]) as Ref<T[]>

  watch(source, () => {
    selected.value = []
  })

  return selected
}
