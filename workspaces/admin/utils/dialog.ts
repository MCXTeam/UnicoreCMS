import type { Translate } from '~/types/i18n'

export function dialogHeader(t: Translate, newKey: string, editing: boolean, name?: string | null): string {
  if (!editing) return t(newKey)
  const label = name?.trim()
  return label ? t('admin.dialog_edit_named', { name: label }) : t('admin.dialog_edit')
}
