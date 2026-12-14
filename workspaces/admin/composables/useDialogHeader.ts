import type { Ref } from 'vue'

interface DialogSubject {
  editing: boolean
  id?: unknown
  name?: string | null
}

export function useDialogHeader(newKey: string, visible: Ref<boolean>, subject: () => DialogSubject) {
  const { t } = useI18n()
  const name = ref<string | null>(null)

  watch(
    [visible, () => subject().editing, () => subject().id],
    () => {
      name.value = subject().name ?? null
    },
    { immediate: true },
  )

  return computed(() => dialogHeader(t, newKey, subject().editing, name.value))
}
