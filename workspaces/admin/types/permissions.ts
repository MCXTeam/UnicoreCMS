import type { PermissionCatalogEntry } from 'unicore-common/permissions'

export interface PermissionGroupState {
  total: number
  enabled: number
  all: boolean
  some: boolean
  managed: number
}

export interface PermissionScopeView {
  label?: string
  hint: string
  title: string
}

export interface PermissionRowView {
  entry: PermissionCatalogEntry
  on: boolean
  covered: boolean
  locked: boolean
  scope: PermissionScopeView | null
}
