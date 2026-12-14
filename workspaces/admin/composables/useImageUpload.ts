interface ImageUploadMessages {
  uploaded?: string
  removed?: string
  rejected?: string
}

const DEFAULT_MESSAGES = {
  uploaded: 'admin.icon_updated',
  removed: 'admin.icon_deleted',
  rejected: 'admin.images_only',
}

export function useImageUpload(messages: ImageUploadMessages = {}) {
  const { $api } = useNuxtApp()
  const { t } = useI18n()
  const notify = useNotify()
  const keys = { ...DEFAULT_MESSAGES, ...messages }
  const loading = ref(false)

  async function guarded(task: () => Promise<unknown>, onFailure: (error: unknown) => void): Promise<boolean> {
    loading.value = true
    try {
      await task()
      return true
    } catch (error) {
      onFailure(error)
      return false
    } finally {
      loading.value = false
    }
  }

  async function upload(url: string, file: File): Promise<boolean> {
    const body = new FormData()
    body.append('file', file)
    const done = await guarded(
      () => $api.patch(url, body, { headers: { 'Content-Type': 'multipart/form-data' } }),
      (error) => notify.error(error, keys.rejected),
    )
    if (done) notify.success(t(keys.uploaded))
    return done
  }

  async function remove(url: string): Promise<boolean> {
    const done = await guarded(
      () => $api.delete(url),
      (error) => notify.error(error),
    )
    if (done) notify.success(t(keys.removed))
    return done
  }

  return { loading, upload, remove }
}
