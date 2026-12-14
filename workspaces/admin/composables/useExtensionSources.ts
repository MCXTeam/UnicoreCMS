import type { ExtensionKind } from 'unicore-common/extensions'
import type { ExtensionSource } from '~/types/extensions'
import { blankSource, sourcePayload } from '~/utils/extensions'

export function useExtensionSources(kind: ExtensionKind, onChanged: () => void) {
  const { $api } = useNuxtApp()
  const { t } = useI18n()
  const notify = useNotify()
  const confirm = useConfirmAction()
  const sources = ref<ExtensionSource[]>([])
  const loading = ref(false)
  const saving = ref(false)
  const form = ref<ExtensionSource>(blankSource(kind))
  const rows = computed(() => sources.value.filter((source) => source.kind === kind))

  const reset = () => {
    form.value = blankSource(kind)
  }

  async function load() {
    loading.value = true
    try {
      sources.value = (await $api.get<ExtensionSource[]>('/admin/extensions/sources')).data
    } catch (error) {
      notify.error(error)
    } finally {
      loading.value = false
      reset()
    }
  }

  function edit(source: ExtensionSource) {
    form.value = { ...blankSource(kind), ...source, token: '' }
  }

  async function save() {
    saving.value = true
    try {
      const payload = sourcePayload(form.value, kind)
      if (form.value.id) await $api.patch(`/admin/extensions/sources/${form.value.id}`, payload)
      else await $api.post('/admin/extensions/sources', payload)
      notify.success(t('admin.saved'))
      await load()
      onChanged()
    } catch (error) {
      notify.error(error, 'admin.catalog_source_error_save')
    } finally {
      saving.value = false
    }
  }

  function remove(source: ExtensionSource) {
    confirm.remove({
      header: source.name,
      message: t('admin.catalog_source_remove_confirm'),
      acceptLabel: t('admin.extension_remove'),
      accept: async () => {
        try {
          await $api.delete(`/admin/extensions/sources/${source.id}`)
          onChanged()
        } catch (error) {
          notify.error(error)
        }
        await load()
      },
    })
  }

  return { rows, loading, saving, form, load, reset, edit, save, remove }
}
