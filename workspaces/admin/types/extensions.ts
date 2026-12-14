import type { ExtensionCatalogStatus, ExtensionKind, ExtensionSourceType } from 'unicore-common/extensions'
import type { ExtensionStep, ThemeSide } from '~/constants/extensions'

export type LocalizedText = string | Record<string, string> | null | undefined

export type ModuleStatus = 'active' | 'broken' | 'new' | 'disabled'

export type ThemeStatus = 'active' | 'available' | 'broken' | 'incompatible'

export interface ModuleItem {
  id: string
  version: string
  name: LocalizedText
  description: LocalizedText
  status: ModuleStatus
  reason?: string
  hasServer: boolean
  hasClient: boolean
  hasAdmin: boolean
  config?: unknown[]
}

export interface ThemeItem {
  id: string
  version: string
  name: LocalizedText
  side: ThemeSide
  status: ThemeStatus
  reason?: string
  replaces: string[]
}

export interface ThemesResponse {
  themes: ThemeItem[]
  locked: Record<ThemeSide, boolean>
}

export interface CatalogEntry {
  id: string
  kind: ExtensionKind
  version: string
  name: LocalizedText
  description: LocalizedText
  status: ExtensionCatalogStatus
  installedVersion?: string
  compatible: boolean
  unicoreApi?: string
  source: { id: string; name: string }
}

export interface CatalogSource {
  id: string
  name: string
  error?: string
}

export interface CatalogResponse {
  entries: CatalogEntry[]
  sources: CatalogSource[]
}

export interface ExtensionInstallResult {
  kind: ExtensionKind
  previousVersion?: string
  steps?: Partial<Record<ExtensionStep, boolean>>
  sides?: ThemeSide[]
}

export interface ExtensionSource {
  id: string | null
  name: string
  kind: ExtensionKind
  type: ExtensionSourceType
  location: string
  token: string
  enabled: boolean
  builtin: boolean
  hasToken: boolean
}
