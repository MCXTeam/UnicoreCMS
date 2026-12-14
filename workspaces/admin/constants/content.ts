import type { ContentMode, DeliveryStatus } from '~/types/content'
import type { StatusTone } from '~/types/ui'

export const CONTENT_MODES: { value: ContentMode; label: string }[] = [
  { value: 'visual', label: 'admin.visual' },
  { value: 'html', label: 'HTML' },
]

export const CONTENT_SECTIONS = {
  main: { key: 'main', label: 'admin.section_main', icon: 'pi pi-info-circle' },
  content: { key: 'content', label: 'admin.section_content', icon: 'pi pi-align-left' },
  media: { key: 'media', label: 'admin.section_media', icon: 'pi pi-image' },
  publish: { key: 'publish', label: 'admin.section_publish', icon: 'pi pi-send' },
  extra: { key: 'extra', label: 'admin.section_extra', icon: 'pi pi-code' },
  translation: { key: 'translation', label: 'admin.section_translation', icon: 'pi pi-language' },
} as const

export const DELIVERY_STATUS: Record<DeliveryStatus, { tone: StatusTone; label: string }> = {
  sent: { tone: 'done', label: 'admin.delivery_status_sent' },
  failed: { tone: 'error', label: 'admin.delivery_status_failed' },
  pending: { tone: 'wait', label: 'admin.delivery_status_pending' },
}

export const EMAIL_MODES = [
  { value: 'preview', label: 'admin.email_preview', icon: 'pi pi-eye' },
  { value: 'html', label: 'HTML', icon: 'pi pi-code' },
  { value: 'simple', label: 'admin.email_simple_editor', icon: 'pi pi-pencil' },
] as const

export type EmailMode = (typeof EMAIL_MODES)[number]['value']

export const EMAIL_EDITOR_ROWS = 18

export const LOCALE_KEY_PATTERN = /^[a-z0-9_]+(\.[a-z0-9_]+)+$/

export const LOCALE_CODE_PATTERN = /^[a-z]{2}$/


export const LAYOUT_BLOCK_ICONS: Record<string, string> = {
  logo: 'pi pi-image',
  nav: 'pi pi-list',
  text: 'pi pi-align-left',
  image: 'pi pi-image',
  icons: 'pi pi-share-alt',
  html: 'pi pi-code',
  login: 'pi pi-user',
  launcher: 'pi pi-download',
  locale: 'pi pi-globe',
  theme: 'pi pi-moon',
  online: 'pi pi-chart-line',
  spacer: 'pi pi-arrows-h',
}

export const LAYOUT_FALLBACK_ICON = 'pi pi-box'

export const LAYOUT_COMPONENT_BLOCKS = ['login', 'launcher', 'locale', 'theme', 'online', 'nav', 'logo']

export const LAYOUT_TITLED_BLOCKS = ['text', 'nav', 'icons']

export const LAYOUT_LINKED_BLOCKS = ['nav', 'icons']

export const LAYOUT_SIZED_BLOCKS = ['logo', 'image', 'icons']

export const LAYOUT_CONTENT_BLOCKS = ['text', 'html', 'image', 'logo', 'nav', 'icons']

export const LAYOUT_SIZE_RANGE = { min: 8, max: 400 }

export const LAYOUT_COLUMNS_RANGE = { min: 1, max: 4 }

export const LAYOUT_NARROW_QUERY = '(max-width: 991px)'
