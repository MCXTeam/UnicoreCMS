import { FORBIDDEN_FROM_QUERY, routeAccess, SUPERUSER_ONLY } from '~/constants/access'
import { navigationItemFor } from '~/utils/navigation'
import { useAllNavigation, useRouteAccess } from '~/composables/useNavigation'
import { useAuthStore } from '~/stores/auth'

export function useRouteDenial() {
  const route = useRoute()
  const canOpen = useRouteAccess()
  const navigation = useAllNavigation()
  const catalog = usePermissionCatalog()
  const auth = useAuthStore()
  const { t } = useI18n()

  const from = computed(() => {
    const value = route.query[FORBIDDEN_FROM_QUERY]

    return typeof value === 'string' && /^\/(?!\/)/.test(value) ? value : ''
  })

  const denied = computed(() => Boolean(from.value) && !canOpen(from.value))

  const section = computed(() => {
    const item = navigationItemFor(navigation.value, from.value)

    return item ? t(item.label) : t('admin.access_denied')
  })

  const requirement = computed(() => {
    const access = routeAccess(from.value)

    if (!access) return ''
    if (access === SUPERUSER_ONLY) return t('admin.section_denied_superuser')

    const granted = (permission: string) => auth.can([permission])
    const labels = (permissions: string[]) => permissions.map((permission) => catalog.label(permission)).join(', ')
    const required = Array.isArray(access) ? [] : access.all
    const oneOf = Array.isArray(access) ? access : (access.any ?? [])
    const missing = required.filter((permission) => !granted(permission))

    if (missing.length)
      return t(missing.length > 1 ? 'admin.access_requires_all' : 'admin.access_requires', { permission: labels(missing) })
    if (oneOf.length && !oneOf.some(granted))
      return t(oneOf.length > 1 ? 'admin.access_requires_any' : 'admin.access_requires', { permission: labels(oneOf) })

    return ''
  })

  return { from, denied, section, requirement }
}
