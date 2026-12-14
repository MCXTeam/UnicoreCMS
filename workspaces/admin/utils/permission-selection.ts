import type { PermissionCatalogEntry } from 'unicore-common/permissions'
import { denyTarget, isDenyPattern, longestScope, permissionMatches, satisfiesPermission } from 'unicore-common/permissions'

const DENY_PREFIX = '!'

export function createPermissionSelection(entries: PermissionCatalogEntry[]) {
  const known = new Set(entries.map((entry) => entry.key))
  const scoped = entries.filter((entry) => entry.scope).map((entry) => entry.key)
  const defaults = new Set(entries.filter((entry) => entry.granted).map((entry) => entry.key))
  const grantable = new Set(entries.filter((entry) => entry.grantable !== false).map((entry) => entry.key))

  const isLocked = (entry: PermissionCatalogEntry) => entry.grantable === false

  function scopeBase(key: string): string | null {
    return known.has(key) ? null : longestScope(key, scoped)
  }

  function scopeIds(patterns: string[], key: string): string[] {
    return patterns.filter((pattern) => scopeBase(pattern) === key).map((pattern) => pattern.slice(key.length + 1))
  }

  function isExplicit(patterns: string[], key: string): boolean {
    return patterns.includes(key) || patterns.some((pattern) => scopeBase(pattern) === key)
  }

  function isDenied(patterns: string[], key: string): boolean {
    return patterns.some((pattern) => isDenyPattern(pattern) && permissionMatches(key, denyTarget(pattern)))
  }

  function isOn(patterns: string[], key: string): boolean {
    if (defaults.has(key)) return !isDenied(patterns, key)

    return isExplicit(patterns, key) || satisfiesPermission(patterns, key)
  }

  function isCovered(patterns: string[], key: string): boolean {
    return !isExplicit(patterns, key) && satisfiesPermission(patterns, key)
  }

  function toggle(patterns: string[], key: string): string[] {
    if (!grantable.has(key)) return patterns

    if (isOn(patterns, key)) {
      const next = patterns.filter((pattern) => pattern !== key && scopeBase(pattern) !== key)

      if (defaults.has(key) || satisfiesPermission(next, key)) next.push(`${DENY_PREFIX}${key}`)

      return next
    }

    const next = patterns.filter((pattern) => pattern !== `${DENY_PREFIX}${key}`)

    if (!defaults.has(key) && !satisfiesPermission(next, key)) next.push(key)

    return next
  }

  const grantableOf = (group: PermissionCatalogEntry[]) => group.filter((entry) => !isLocked(entry))

  function dangerToEnable(patterns: string[], group: PermissionCatalogEntry[]): PermissionCatalogEntry[] {
    return grantableOf(group).filter((entry) => entry.danger && !isOn(patterns, entry.key))
  }

  function groupState(patterns: string[], group: PermissionCatalogEntry[]) {
    const managed = grantableOf(group)
    const enabled = group.filter((entry) => isOn(patterns, entry.key)).length
    const all = managed.length > 0 && managed.every((entry) => isOn(patterns, entry.key))

    return { total: group.length, enabled, all, some: !all && enabled > 0, managed: managed.length }
  }

  function toggleGroup(patterns: string[], group: PermissionCatalogEntry[], includeDanger = false): string[] {
    const turnOn = !groupState(patterns, group).all
    const targets = grantableOf(group).filter((entry) => !turnOn || includeDanger || !entry.danger)
    let next = [...patterns]

    for (const entry of targets) if (isOn(next, entry.key) !== turnOn) next = toggle(next, entry.key)

    return next
  }

  function setScope(patterns: string[], key: string, ids: string[]): string[] {
    const next = patterns.filter((pattern) => pattern !== key && scopeBase(pattern) !== key)

    if (!ids.length) next.push(key)
    else next.push(...ids.map((id) => `${key}.${id}`))

    return next
  }

  function toggleScopeId(patterns: string[], key: string, id: string, allIds: string[], collapseAll: boolean): string[] {
    const chosen = scopeIds(patterns, key)
    const current = chosen.length ? chosen : allIds
    const next = current.includes(id) ? current.filter((item) => item !== id) : [...current, id]

    if (!next.length) return toggle(patterns, key)

    return setScope(patterns, key, collapseAll && next.length === allIds.length ? [] : next)
  }

  return { isLocked, scopeIds, isOn, isCovered, toggle, groupState, dangerToEnable, toggleGroup, setScope, toggleScopeId }
}

export type PermissionSelection = ReturnType<typeof createPermissionSelection>

export function matchesPermissionQuery(query: string, key: string, label: string): boolean {
  const search = query.trim().toLowerCase()

  return !search || key.toLowerCase().includes(search) || label.toLowerCase().includes(search)
}
