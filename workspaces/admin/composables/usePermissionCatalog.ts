import type { PermissionCatalogEntry } from 'unicore-common/permissions'
import { PERMISSIONS, permissionGroupKey, permissionHintKey, permissionLabelKey, registerPermissions } from 'unicore-common/permissions'
import { useMessages } from '~/composables/useLocale'

export interface PermissionScopeOption {
  id: string
  name: string
  labelKey?: string
}

export interface PermissionGroupView {
  group: string
  label: string
  permissions: PermissionCatalogEntry[]
}

export function usePermissionCatalog() {
  const permissions = useState<PermissionCatalogEntry[]>('permission-catalog', () => [])
  const servers = useState<PermissionScopeOption[]>('permission-scopes', () => [])
  const punishments = useState<PermissionScopeOption[]>('punishment-permission-scopes', () => [])
  const loaded = useState<boolean>('permission-catalog-loaded', () => false)
  const failed = useState<boolean>('permission-catalog-failed', () => false)
  const messages = useMessages()

  const { $api, $t } = useNuxtApp() as any

  async function load(force = false) {
    if (loaded.value && !force) return

    failed.value = false

    try {
      const { data } = await $api.get('/admin/permissions/catalog')

      permissions.value = data.permissions || []
      registerPermissions(
        Object.fromEntries(
          permissions.value.filter((entry) => !(entry.key in PERMISSIONS)).map(({ key, grantable, ...meta }) => [key, meta]),
        ),
      )
      servers.value = data.servers || []
      punishments.value = data.punishments || []
      loaded.value = true
    } catch {
      failed.value = true
    }
  }

  const label = (key: string): string => {
    const locale = permissionLabelKey(key)

    return messages.value[locale] ?? key
  }

  const hint = (key: string): string => {
    const locale = permissionHintKey(key)

    return messages.value[locale] ?? ''
  }

  const groupLabel = (group: string): string => {
    const locale = permissionGroupKey(group)

    return messages.value[locale] ?? group
  }

  const groups = computed<PermissionGroupView[]>(() => {
    const order: string[] = []
    const buckets = new Map<string, PermissionCatalogEntry[]>()

    for (const entry of permissions.value) {
      if (!buckets.has(entry.group)) {
        buckets.set(entry.group, [])
        order.push(entry.group)
      }

      buckets.get(entry.group)!.push(entry)
    }

    return order.map((group) => ({ group, label: groupLabel(group), permissions: buckets.get(group)! }))
  })

  return { permissions, servers, punishments, groups, loaded, failed, load, label, hint, groupLabel, t: $t }
}
