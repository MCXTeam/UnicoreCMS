export interface ServerOption {
  id: string
  name: string
}

export interface ApiKeyRow {
  secret: string
  hint: string | null
  comment: string | null
  perms: string[] | null
  allow: string[] | null
  servers: string[] | null
  created: string
}

export interface ApiKeyDraft {
  secret?: string
  hint: string | null
  comment: string | null
  perms: string[]
  allow: string[]
  servers: string[]
}

export interface WebhookKind {
  id: string
  description: string
  supports: string[]
}

export interface WebhookRow {
  id: number
  name: string
  type: string
  request: string
  url: string | null
  target: string | null
  auto_publish: boolean
  update_on_edit: boolean
}

export interface WebhookDraft {
  id: number | null
  name: string | null
  type: string | null
  request: string | null
  url: string | null
  target: string | null
  auto_publish: boolean
  update_on_edit: boolean
}

export interface ConfigEntry {
  key: string | null
  value: string | null
  type: number | null
  important: boolean | null
}

export interface AuditLog {
  id: number
  action: string
  created: string
  class: string
  status: 'success' | 'failure'
  actorName: string | null
  actorType: string
  targetType: string | null
  targetName: string | null
  targetId: string | null
  client: string | null
  ip: string | null
  changes: Record<string, [unknown, unknown]> | null
  meta: Record<string, unknown> | null
}

export interface LogTarget {
  label: string
  raw: boolean
  to?: string
}

export interface AuditPlayer {
  uuid: string
  username: string
  skin?: object | null
}

export interface AuditClass {
  id: string
  labelKey: string
}

export interface AuditAction {
  key: string
  class: string
  labelKey?: string
}

export interface AuditFilters {
  class: string | null
  action: string | null
  status: string | null
}
