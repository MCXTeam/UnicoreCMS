import { useLoadState } from '~/composables/useLoadState'

interface RewardMessages {
  created: string
  updated: string
  deleted: string
}

const DEFAULT_MESSAGES: RewardMessages = {
  created: 'admin.vote_created',
  updated: 'admin.vote_updated',
  deleted: 'admin.vote_deleted',
}

interface RewardsOptions<T> {
  searchFields: (keyof T)[]
  messages?: Partial<RewardMessages>
}

export function useMoneyRewards<T extends { id: number }>(url: string, options: RewardsOptions<T>) {
  const { $api } = useNuxtApp()
  const { t } = useI18n()
  const notify = useNotify()
  const keys = { ...DEFAULT_MESSAGES, ...options.messages }
  const items = ref<T[]>([]) as Ref<T[]>
  const saving = ref(false)
  const search = ref('')
  const { loading, loaded, failed, run, bindings } = useLoadState()

  const rows = computed(() => filterRows(items.value, options.searchFields, search.value))

  const load = () =>
    run(
      () => $api.get<T[]>(url),
      (response) => {
        items.value = response.data
      },
    )

  async function save(draft: { id: number | null }): Promise<boolean> {
    const { id, ...body } = draft
    saving.value = true

    try {
      if (id === null) await $api.post(url, body)
      else await $api.patch(`${url}/${id}`, body)

      notify.success(t(id === null ? keys.created : keys.updated))
      return true
    } catch (error) {
      notify.error(error, 'admin.invalid_data')
      return false
    } finally {
      saving.value = false
    }
  }

  const { remove } = useBulkRemoval<T>({ url, reload: load, removedKey: keys.deleted })

  const stateBindings = bindings({ retry: load, search })

  return { items, rows, search, loading, loaded, failed, stateBindings, saving, load, save, remove }
}
