import { computed, type ComputedRef } from 'vue'
import { anyScope, canEditField, fieldPermission, satisfiesPermission, type PermissionEntity } from 'unicore-common/permissions'
import { useAuthStore } from '~/stores/auth'
import type { PermissionRequirement } from 'unicore-api/admin'

export type ServerRef = string | { id: string }

export type ServerScopeArg = ServerRef | ServerRef[] | null | undefined

export type AccessRequirement = PermissionRequirement

export type AccessMode = 'any' | 'all'

export type ScopedChecker = (servers?: ServerScopeArg) => boolean

export type FieldChecker = (updating?: boolean) => boolean

export interface ScopedServer {
  id: string
}

function serverIds(servers: ServerScopeArg): string[] {
  if (!servers) return []

  const list = Array.isArray(servers) ? servers : [servers]

  return list.map((server) => (typeof server === 'string' ? server : server?.id)).filter(Boolean) as string[]
}

function requirementList(requirement: AccessRequirement): readonly string[] {
  return typeof requirement === 'string' ? [requirement] : requirement
}

export function usePermissions() {
  const auth = useAuthStore()
  const superuser = computed(() => Boolean(auth.user?.superuser))

  function can(requirement: AccessRequirement, mode: AccessMode = 'any'): boolean {
    const check = (permission: string) => auth.has(anyScope(permission))
    const list = requirementList(requirement)

    return mode === 'all' ? list.every(check) : list.some(check)
  }

  function canOn(permission: string, servers?: ServerScopeArg): boolean {
    if (auth.has(permission)) return true

    return serverIds(servers).some((id) => auth.has(`${permission}.${id}`))
  }

  function canEdit(entity: PermissionEntity, field: string, creating = false): boolean {
    return superuser.value || canEditField(entity, field, auth.user?.perms || [], !creating)
  }

  function missingFieldPermission(entity: PermissionEntity, field: string, creating = false): string | null {
    return canEdit(entity, field, creating) ? null : fieldPermission(entity, field)
  }

  function serverScope(permission: string): string[] | null {
    if (superuser.value) return null

    const perms = auth.user?.perms || []

    if (satisfiesPermission(perms, permission)) return null

    const prefix = `${permission}.`

    return perms.filter((perm) => perm.startsWith(prefix) && !perm.includes('*')).map((perm) => perm.slice(prefix.length))
  }

  return { superuser, can, canOn, canEdit, missingFieldPermission, serverScope }
}

export function useAccess<T extends Record<string, string>>(map: T): Record<keyof T, ComputedRef<boolean>> {
  const { can } = usePermissions()
  const access = {} as Record<keyof T, ComputedRef<boolean>>

  for (const key of Object.keys(map) as (keyof T)[]) access[key] = computed(() => can(map[key]))

  return access
}

export function useScopedAccess<T extends Record<string, string>>(map: T): Record<keyof T, ScopedChecker> {
  const { canOn } = usePermissions()
  const scoped = {} as Record<keyof T, ScopedChecker>

  for (const key of Object.keys(map) as (keyof T)[]) scoped[key] = (servers) => canOn(map[key], servers)

  return scoped
}

export function useFieldAccess<T extends Record<string, string>>(entity: PermissionEntity, map: T): Record<keyof T, FieldChecker> {
  const { canEdit } = usePermissions()
  const access = {} as Record<keyof T, FieldChecker>

  for (const key of Object.keys(map) as (keyof T)[]) access[key] = (updating = true) => canEdit(entity, map[key], !updating)

  return access
}

export function useServerScope(permission: string): ComputedRef<string[] | null> {
  const { serverScope } = usePermissions()

  return computed(() => serverScope(permission))
}

export function scopedServers<T extends ScopedServer>(servers: T[], allowed: string[] | null): T[] {
  if (!allowed) return servers

  return servers.filter((server) => allowed.includes(server.id))
}
