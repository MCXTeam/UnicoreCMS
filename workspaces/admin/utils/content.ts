import { fullSizeTemplate } from '~/constants'
import type { DeliveryStatus, NewsDraft, PageDraft } from '~/types/content'
import { omitKeys } from '~/utils/entity'
import { isConflict } from '~/utils/http'

export const blankNews = (): NewsDraft => ({
  id: null,
  title: null,
  description: null,
  short_description: null,
  full_size: false,
  hidden: false,
  custom_css: null,
  custom_js: null,
  image: null,
  link: null,
})

export const blankPage = (): PageDraft => ({
  id: null,
  title: null,
  description: null,
  path: null,
  content: null,
  full_size: false,
  custom_css: null,
  custom_js: null,
})

export function newsFormData(news: NewsDraft, webhooks: number[], file?: File | null): FormData {
  const form = new FormData()

  form.append('title', String(news.title))
  form.append('description', String(news.description))
  form.append('full_size', news.full_size ? 'true' : 'false')
  form.append('hidden', news.hidden ? 'true' : 'false')
  if (news.short_description) form.append('short_description', news.short_description)
  if (news.custom_css) form.append('custom_css', news.custom_css)
  if (news.custom_js) form.append('custom_js', news.custom_js)
  if (file) form.append('file', file)
  form.append('webhooks', webhooks.join(','))

  return form
}

export const newsUpdatePayload = (news: NewsDraft) => omitKeys(news, ['id', 'image'])

export const pageUpdatePayload = (page: PageDraft) => omitKeys(page, ['id'])

export function fullSizeContent(current: string | null | undefined, heading: string, text: string): string | null {
  if (String(current || '').trim()) return null

  return fullSizeTemplate(heading, text)
}


export const pageConflictKey = (error: unknown) => (isConflict(error) ? 'admin.page_path_exists' : null)

export const localeConflictKey = (error: unknown) => (isConflict(error) ? 'admin.locale_code_exists' : null)

export function deliveryStatusOf(status: string): DeliveryStatus {
  return status === 'sent' || status === 'failed' ? status : 'pending'
}
