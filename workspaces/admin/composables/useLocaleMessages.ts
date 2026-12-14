import type { LocaleMessages, LocaleRow } from '~/types/content'
import { changedMessages, countChanged, defaultLocaleCode } from '~/utils/locales'

export function useLocaleMessages() {
  const { $api } = useNuxtApp()
  const notify = useNotify()
  const confirm = useConfirmAction()
  const { t } = useI18n()
  const { saving, run } = useSaveAction()

  const loading = ref(true)
  const locales = ref<LocaleRow[]>([])
  const keys = ref<string[]>([])
  const code = ref<string | null>(null)
  const loadedCode = ref<string | null>(null)
  const messages = ref<LocaleMessages>({})
  const original = ref<LocaleMessages>({})
  let request = 0

  const changed = computed(() => countChanged(keys.value, messages.value, original.value))
  const ready = computed(() => !loading.value && !saving.value && code.value === loadedCode.value)

  async function loadMessages() {
    const current = ++request
    const target = code.value

    if (!target) {
      messages.value = {}
      original.value = {}
      loadedCode.value = null
      loading.value = false
      return
    }

    loading.value = true
    try {
      const loaded: LocaleMessages = (await $api.get(`/locales/${target}/messages`)).data
      if (current !== request || target !== code.value) return
      original.value = loaded
      messages.value = { ...loaded }
      loadedCode.value = target
    } catch (error) {
      if (current === request) notify.error(error)
    } finally {
      if (current === request) loading.value = false
    }
  }

  async function load() {
    loading.value = true
    try {
      const nextLocales: LocaleRow[] = (await $api.get('/locales/all')).data
      const nextKeys: string[] = (await $api.get('/locales/keys')).data
      locales.value = nextLocales
      keys.value = nextKeys
      if (!nextLocales.some((locale) => locale.code === code.value)) code.value = defaultLocaleCode(nextLocales)
      await loadMessages()
    } catch (error) {
      notify.error(error)
      loading.value = false
    }
  }

  function setMessage(key: string, value: string | undefined) {
    messages.value = { ...messages.value, [key]: value ?? '' }
  }

  async function save() {
    const patch = changedMessages(keys.value, messages.value, original.value)
    const done = await run(() => $api.patch(`/locales/${code.value}/messages`, { messages: patch }), {
      success: 'admin.translations_saved',
      failure: 'admin.translations_save_failed',
    })
    if (done) await loadMessages()
  }

  async function addKey(key: string, value: string | null | undefined): Promise<boolean> {
    if (keys.value.includes(key)) {
      notify.warn(t('admin.key_exists'))
      return false
    }

    const done = await run(() => $api.patch(`/locales/${code.value}/messages`, { messages: { [key]: value || '' } }), {
      failure: 'admin.key_add_failed',
    })
    if (done) await load()
    return done
  }

  function removeKey(key: string) {
    confirm.remove({
      message: t('admin.key_delete_confirm', { key }),
      accept: async () => {
        loading.value = true
        try {
          await $api.delete(`/locales/keys/${encodeURIComponent(key)}`)
        } catch (error) {
          notify.error(error)
        }
        await load()
      },
    })
  }

  return {
    loading,
    saving,
    locales,
    keys,
    code,
    loadedCode,
    messages,
    original,
    changed,
    ready,
    load,
    loadMessages,
    setMessage,
    save,
    addKey,
    removeKey,
  }
}
