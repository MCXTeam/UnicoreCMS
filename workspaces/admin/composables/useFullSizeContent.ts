import type { Ref } from 'vue'
import type { ContentMode } from '~/types/content'
import { fullSizeContent } from '~/utils/content'

type TextKeys<T> = { [K in keyof T]: T[K] extends string | null ? K : never }[keyof T] & string

export function useFullSizeContent<T extends { full_size: boolean }>(draft: Ref<T>, field: TextKeys<T>, mode: Ref<ContentMode>) {
  const { t } = useI18n()

  return (enabled: boolean) => {
    draft.value.full_size = enabled
    if (!enabled) return

    const content = fullSizeContent(
      draft.value[field] as string | null,
      t('admin.full_size_template_heading'),
      t('admin.full_size_template_text'),
    )
    if (content === null) return

    ;(draft.value as Record<string, unknown>)[field] = content
    mode.value = 'html'
  }
}
