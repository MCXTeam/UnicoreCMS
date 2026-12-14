export type StatusTone = 'done' | 'wait' | 'progress' | 'error' | 'active' | 'new' | 'off'
export type PillTone = 'done' | 'wait' | 'error' | 'info' | 'off'
export type MeterTone = 'ok' | 'warn' | 'off'
export type CalloutTone = 'info' | 'warn' | 'danger' | 'ok'
export type AttentionTone = 'error' | 'wait' | 'info'
export type DeltaTone = 'up' | 'down' | 'neutral'
export type DialogSize = 'sm' | 'md' | 'lg' | 'xl'
export type PermissionRequirement = string | readonly string[]

export interface StatusMeta {
  tone: StatusTone
  label: string
  icon?: string
}

export interface Crumb {
  label: string
  to?: string
}

export interface KeyValueItem {
  label: string
  value: string | number | null
}

export interface RowAction {
  key: string
  label: string
  icon: string
  to?: string
  command?: () => unknown
  perm?: PermissionRequirement
  allowed?: boolean
  inline?: boolean
  danger?: boolean
}
