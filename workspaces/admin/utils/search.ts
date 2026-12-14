import { QUERY_KEYS } from '~/constants/query-actions'
import type { PaletteItem, PaletteSourceDefinition } from '~/types/search'

export function filterPaletteItems(items: PaletteItem[], needle: string, limit: number): PaletteItem[] {
  const query = needle.trim().toLowerCase()

  return items.filter((item) => `${item.label} ${item.meta ?? ''}`.toLowerCase().includes(query)).slice(0, limit)
}

export function toPaletteItem(source: PaletteSourceDefinition, row: unknown, icon?: string): PaletteItem {
  const hit = source.hit(row)

  return {
    key: `${source.id}-${hit.id}`,
    label: hit.label,
    meta: hit.meta,
    skin: hit.skin,
    icon,
    to: hit.to ?? `${source.path}?${QUERY_KEYS.edit}=${encodeURIComponent(String(hit.id))}`,
  }
}
