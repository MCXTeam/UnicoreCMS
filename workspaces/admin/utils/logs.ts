import { AUDIT_USER_TYPE } from 'unicore-common/audit'
import { playerPath } from '~/utils/players'
import type { AuditFilters, AuditLog, AuditPlayer, LogTarget } from '~/types/system'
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

const UUID_PATTERN = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i

export function logTarget(log: Pick<AuditLog, 'targetType' | 'targetName' | 'targetId'>): LogTarget | null {
  const name = log.targetName?.trim()
  const id = log.targetId?.trim()
  const userId = log.targetType === AUDIT_USER_TYPE && id && UUID_PATTERN.test(id) ? id : null
  const to = userId ? playerPath(userId) : undefined

  if (name) return { label: name, raw: false, to }
  if (id) return { label: id, raw: true, to }

  return null
}
