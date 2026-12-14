type RowKey = string | number

interface BulkRemovalOptions<T> {
  url: string
  reload: () => Promise<unknown>
  removedKey: string
  removedManyKey?: string
  selected?: Ref<T[]>
  key?: (row: T) => RowKey
  confirmMessage?: (row: T) => string
}

const byId = (row: unknown) => (row as { id: RowKey }).id

export function useBulkRemoval<T>(options: BulkRemovalOptions<T>) {
  const { $api } = useNuxtApp()
  const { t } = useI18n()
  const notify = useNotify()
  const confirm = useConfirmAction()
  const keyOf = options.key ?? byId

  async function mutate(task: () => Promise<unknown>, successKey: string) {
    try {
      await task()
      notify.success(t(successKey))
      if (options.selected) options.selected.value = []
    } catch (error) {
      notify.error(error)
    }
    await options.reload()
  }

  function remove(row: T) {
    confirm.remove({
      message: options.confirmMessage?.(row),
      accept: () => mutate(() => $api.delete(`${options.url}/${keyOf(row)}`), options.removedKey),
    })
  }

  function removeMany() {
    const rows = options.selected?.value ?? []
    if (!rows.length) return
    confirm.remove({
      header: t('admin.delete_many', { count: rows.length }),
      accept: () =>
        mutate(
          () => $api.delete(`${options.url}/bulk`, { data: { items: rows.map(keyOf) } }),
          options.removedManyKey ?? options.removedKey,
        ),
    })
  }

  return { remove, removeMany }
}
