import type { ServerGalleryImage } from '~/types/servers'

export function useServerGallery(serverId: () => string | null) {
  const { $api } = useNuxtApp()
  const { t } = useI18n()
  const notify = useNotify()
  const images = ref<ServerGalleryImage[]>([]) as Ref<ServerGalleryImage[]>
  const loading = ref(false)

  async function load() {
    const id = serverId()

    if (!id) return

    try {
      images.value = (await $api.get<ServerGalleryImage[]>(`/servers/${id}/gallery`)).data
    } catch (error) {
      notify.error(error)
    }
  }

  async function guarded(task: () => Promise<unknown>, fallbackKey?: string): Promise<boolean> {
    loading.value = true

    try {
      await task()
      await load()
      return true
    } catch (error) {
      notify.error(error, fallbackKey)
      return false
    } finally {
      loading.value = false
    }
  }

  function add(file: File) {
    const body = new FormData()
    body.append('file', file)

    return guarded(
      () => $api.post(`/servers/${serverId()}/gallery`, body, { headers: { 'Content-Type': 'multipart/form-data' } }),
      'admin.images_only',
    )
  }

  function remove(imageId: number) {
    return guarded(async () => {
      await $api.delete(`/servers/${serverId()}/gallery/${imageId}`)
      notify.success(t('admin.media_deleted'))
    })
  }

  return { images, loading, load, add, remove }
}
