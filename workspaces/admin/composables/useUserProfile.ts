import type { UserProfile } from '~/types/users'

export function useUserProfile(uuid: Ref<string>) {
  const { $api } = useNuxtApp()
  const notify = useNotify()
  const user = ref<UserProfile | null>(null)
  const loading = ref(false)
  const failed = ref(false)

  async function load() {
    loading.value = true
    try {
      user.value = (await $api.get<UserProfile>(`/users/${uuid.value}`)).data
      failed.value = false
    } catch (error) {
      failed.value = !user.value
      notify.error(error)
    } finally {
      loading.value = false
    }
  }

  return { user, loading, failed, load }
}
