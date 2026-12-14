import type { LocaleRow } from '~/types/content'
import { localeConflictKey } from '~/utils/content'

export const blankLanguage = (priority = 0): LocaleRow => ({ code: '', name: '', enabled: true, is_default: false, priority })

export function useLocaleLanguages(onChanged: () => unknown) {
  const { $api } = useNuxtApp()
  const notify = useNotify()
  const confirm = useConfirmAction()
  const { t } = useI18n()
  const { saving, run } = useSaveAction()

  async function create(language: LocaleRow): Promise<boolean> {
    const done = await run(() => $api.post('/locales', language), {
      success: 'admin.locale_created',
      failure: 'admin.invalid_data',
      exact: localeConflictKey,
    })
    if (done) await onChanged()
    return done
  }

  async function update(language: LocaleRow): Promise<boolean> {
    const done = await run(() => $api.patch(`/locales/${language.code}`, language), {
      success: 'admin.locale_updated',
      failure: 'admin.invalid_data',
    })
    if (done) await onChanged()
    return done
  }

  function remove(code: string) {
    confirm.remove({
      message: t('admin.locale_delete_confirm'),
      accept: async () => {
        try {
          await $api.delete(`/locales/${code}`)
          notify.success(t('admin.locale_deleted'))
        } catch (error) {
          notify.error(error)
        }
        await onChanged()
      },
    })
  }

  return { saving, create, update, remove }
}
