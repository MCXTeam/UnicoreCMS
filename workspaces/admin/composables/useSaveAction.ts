interface SaveOptions {
  success?: string
  failure?: string
  exact?: (error: unknown) => string | null
}

export function useSaveAction() {
  const notify = useNotify()
  const { t } = useI18n()
  const saving = ref(false)

  async function run(task: () => Promise<unknown>, options: SaveOptions = {}): Promise<boolean> {
    saving.value = true
    try {
      await task()
      if (options.success) notify.success(t(options.success))
      return true
    } catch (error) {
      const exact = options.exact?.(error)
      if (exact) notify.error(null, exact)
      else notify.error(error, options.failure)
      return false
    } finally {
      saving.value = false
    }
  }

  return { saving, run }
}
