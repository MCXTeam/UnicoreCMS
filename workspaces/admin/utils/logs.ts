import type { AuditFilters, AuditPlayer } from '~/types/system'
import type { Translate } from '~/types/i18n'

export function plainValue(value: unknown): string {
  if (value === null || value === undefined) return '—'
  if (Array.isArray(value)) return value.join(', ')
  if (typeof value === 'object') return JSON.stringify(value)
  return String(value)
}

export function translatedOr(t: Translate, key: string, fallback: string): string {
  const value = t(key)
  return value === key ? fallback : value
}

export function changeRows(changes: Record<string, [unknown, unknown]>) {
  return Object.entries(changes).map(([field, [before, after]]) => ({ field, before: plainValue(before), after: plainValue(after) }))
}

export function logPlayerId(player: AuditPlayer | string | null): string | undefined {
  const id = typeof player === 'string' ? player.trim() : player?.uuid
  return id || undefined
}

export function logQuery(filters: AuditFilters, player: AuditPlayer | string | null): Record<string, string> {
  const params: Record<string, string> = {}
  for (const [field, value] of Object.entries(filters)) if (value) params[`filter[${field}]`] = `$eq:${value}`
  const id = logPlayerId(player)
  if (id) params.player = id
  return params
}
