export function useCopy() {
  const notify = useNotify()
  const { t } = useI18n()

  async function copy(value: string) {
    try {
      await navigator.clipboard.writeText(value)
      notify.success(t('admin.copied'))
    } catch (error) {
      notify.error(error)
    }
  }

  return { copy }
}
