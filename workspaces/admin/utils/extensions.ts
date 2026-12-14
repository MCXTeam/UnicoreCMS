import type { ExtensionKind } from 'unicore-common/extensions'
import type { StatusMeta } from '~/types/ui'
import { CATALOG_ACTION_LABEL, CATALOG_STATUS, MODULE_STATUS, THEME_STATUS } from '~/constants/status/extensions'
import { COMPONENT_PARTS, EXTENSION_STEPS, type ComponentPart } from '~/constants/extensions'
import type { CatalogEntry, ExtensionInstallResult, ExtensionSource, LocalizedText, ModuleItem, ThemeItem } from '~/types/extensions'
import type { Translate } from '~/types/i18n'


interface Searchable {
  id: string
  name: LocalizedText
}

export function localizedText(value: LocalizedText, locale: string): string {
  if (!value) return ''
  if (typeof value === 'string') return value

  return value[locale] || value.ru || value.en || Object.values(value)[0] || ''
}

export function filterExtensions<T extends Searchable>(items: T[], query: string, locale: string): T[] {
  const needle = query.trim().toLowerCase()

  if (!needle) return items

  return items.filter((item) => item.id.toLowerCase().includes(needle) || localizedText(item.name, locale).toLowerCase().includes(needle))
}

const PART_FLAGS = { server: 'hasServer', client: 'hasClient', admin: 'hasAdmin' } as const satisfies Record<
  ComponentPart,
  keyof ModuleItem
>

export function modulePartsOf(module: Pick<ModuleItem, (typeof PART_FLAGS)[ComponentPart]>): ComponentPart[] {
  return COMPONENT_PARTS.filter((part) => module[PART_FLAGS[part]])
}

export function catalogEntryKey(entry: Pick<CatalogEntry, 'id' | 'source'>): string {
  return `${entry.source.id}:${entry.id}`
}

export function moduleStatusMeta(module: Pick<ModuleItem, 'status'>): StatusMeta {
  return MODULE_STATUS[module.status]
}

export function themeStatusMeta(theme: Pick<ThemeItem, 'status'>): StatusMeta {
  return THEME_STATUS[theme.status]
}

export function catalogActionLabel(entry: Pick<CatalogEntry, 'status'>): string {
  return CATALOG_ACTION_LABEL[entry.status]
}

export function catalogStatusMeta(entry: Pick<CatalogEntry, 'status' | 'compatible'>): StatusMeta {
  const meta = CATALOG_STATUS[entry.status]

  return entry.compatible ? meta : { tone: 'error', label: meta.label }
}

export function installNextSteps(result: Pick<ExtensionInstallResult, 'steps'>, t: Translate): string {
  const steps = EXTENSION_STEPS.filter((step) => result.steps?.[step]).map((step) => t(`admin.extension_step_${step}`))

  return steps.length ? t('admin.extension_steps', { steps: steps.join(', ') }) : ''
}

export function installSummaryKey(result: Pick<ExtensionInstallResult, 'kind' | 'previousVersion'>): string {
  return `admin.extension_${result.previousVersion ? 'updated' : 'installed'}_${result.kind}`
}

export function blankSource(kind: ExtensionKind): ExtensionSource {
  return { id: null, name: '', kind, type: 'github', location: '', token: '', enabled: true, builtin: false, hasToken: false }
}

export function sourcePayload(form: ExtensionSource, kind: ExtensionKind) {
  return {
    name: form.name,
    kind,
    type: form.type,
    location: form.location,
    enabled: form.enabled,
    ...(form.token ? { token: form.token } : {}),
  }
}
