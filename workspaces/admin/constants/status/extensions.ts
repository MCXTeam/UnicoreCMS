import type { ExtensionCatalogStatus } from 'unicore-common/extensions'
import type { StatusMeta } from '~/types/ui'
import type { ModuleStatus, ThemeStatus } from '~/types/extensions'

export const MODULE_STATUS = {
  active: { tone: 'done', label: 'admin.module_status_active' },
  broken: { tone: 'error', label: 'admin.module_status_broken' },
  new: { tone: 'new', label: 'admin.module_status_new' },
  disabled: { tone: 'off', label: 'admin.module_status_disabled' },
} as const satisfies Record<ModuleStatus, StatusMeta>

export const THEME_STATUS = {
  active: { tone: 'done', label: 'admin.theme_status_active' },
  available: { tone: 'off', label: 'admin.theme_status_available' },
  broken: { tone: 'error', label: 'admin.theme_status_broken' },
  incompatible: { tone: 'error', label: 'admin.theme_status_incompatible' },
} as const satisfies Record<ThemeStatus, StatusMeta>

export const CATALOG_STATUS = {
  new: { tone: 'new', label: 'admin.catalog_status_new' },
  installed: { tone: 'done', label: 'admin.catalog_status_installed' },
  update: { tone: 'active', label: 'admin.catalog_status_update', icon: 'pi pi-arrow-circle-up' },
  ahead: { tone: 'wait', label: 'admin.catalog_status_ahead' },
} as const satisfies Record<ExtensionCatalogStatus, StatusMeta>

export const CATALOG_ACTION_LABEL = {
  new: 'admin.catalog_install',
  update: 'admin.catalog_update',
  installed: 'admin.catalog_reinstall',
  ahead: 'admin.catalog_reinstall',
} as const satisfies Record<ExtensionCatalogStatus, string>
