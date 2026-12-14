import type { GiftReferences, GiftRow } from '~/types/gifts'
import { HTTP_STATUS } from '~/constants/http'
import { statusCodeOf } from '~/utils/http'

export function useGifts() {
  const { $api } = useNuxtApp()
  const notify = useNotify()
  const items = ref<GiftRow[]>([]) as Ref<GiftRow[]>
  const loading = ref(false)
  const loaded = ref(false)

  async function load() {
    loading.value = true
    try {
      items.value = (await $api.get<GiftRow[]>('/cabinet/gifts')).data
      loaded.value = true
    } catch (error) {
      notify.error(error)
    } finally {
      loading.value = false
    }
  }

  return { items, loading, loaded, load }
}

export function useGiftReferences() {
  const { $api } = useNuxtApp()
  const notify = useNotify()
  const references = ref<GiftReferences>({ servers: [], periods: [], donateGroups: [], donatePermissions: [] })

  const fetchReference = (url: string) =>
    $api
      .get(url, { silent: true })
      .then((response) => response.data)
      .catch((error: unknown) => {
        if (statusCodeOf(error) !== HTTP_STATUS.forbidden) notify.error(error)
        return []
      })

  async function load() {
    const [servers, periods, donateGroups, donatePermissions] = await Promise.all(
      ['/servers', '/donates/periods', '/donates/groups', '/donates/permissions'].map(fetchReference),
    )
    references.value = { servers, periods, donateGroups, donatePermissions }
  }

  return { references, load }
}
