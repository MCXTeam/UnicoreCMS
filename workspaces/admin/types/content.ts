export type ContentMode = 'visual' | 'html'

export type DeliveryStatus = 'sent' | 'failed' | 'pending'

export interface NewsDraft {
  id: number | null
  title: string | null
  description: string | null
  short_description: string | null
  full_size: boolean
  hidden: boolean
  custom_css: string | null
  custom_js: string | null
  image: string | null
  link: string | null
}

export interface NewsRow {
  id: number
  title: string
  hidden: boolean
  important?: boolean
  image: string | null
  created: string
}

export interface PublishTarget {
  id: number
  name: string
  request: string
}

export interface NewsDelivery {
  id: number
  status: DeliveryStatus
  attempts: number
  error?: string | null
  sentAt?: string | null
  created: string
  webhook: { name: string }
}

export interface PageDraft {
  id: number | null
  title: string | null
  description: string | null
  path: string | null
  content: string | null
  full_size: boolean
  custom_css: string | null
  custom_js: string | null
}

export interface PageRow {
  id: number
  title: string
  path: string
  is_rules?: boolean
}

export interface EmailRow {
  id: string
  title: string
  content: string
}

export interface LocaleRow {
  code: string
  name: string
  enabled: boolean
  is_default: boolean
  priority: number
}

export type LocaleMessages = Record<string, string>

export interface DragState {
  row: string
  index: number
  id: string
}

export interface DropTarget {
  row: string
  index: number
}
