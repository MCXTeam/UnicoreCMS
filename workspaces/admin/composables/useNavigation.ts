import { adminMenu, type AdminMenuItem } from 'unicore-api/admin'
import { CORE_NAVIGATION, EXTENSIONS_GROUP_ID, type NavGroup, type NavItem } from '~/constants/navigation'
import { routeAccess } from '~/constants/access'
import { useAuthStore } from '~/stores/auth'

const flattenExtensions = (items: AdminMenuItem[]): NavItem[] =>
  items.flatMap((item) =>
    item.items ? flattenExtensions(item.items) : item.to ? [{ label: item.label, icon: item.icon || 'pi pi-box', to: item.to }] : [],
  )

export function useRouteAccess() {
  const auth = useAuthStore()
  return (path: string) => auth.can(routeAccess(path))
}

export function useAllNavigation() {
  return computed<NavGroup[]>(() => {
    const extensions = flattenExtensions(adminMenu())

    return extensions.length
      ? [...CORE_NAVIGATION, { id: EXTENSIONS_GROUP_ID, label: 'admin.menu_extensions', items: extensions }]
      : CORE_NAVIGATION
  })
}

export function useNavigation() {
  const canOpen = useRouteAccess()
  const all = useAllNavigation()

  return computed<NavGroup[]>(() =>
    all.value.map((group) => ({ ...group, items: group.items.filter((item) => canOpen(item.to)) })).filter((group) => group.items.length),
  )
}

export function useNavigationTitle() {
  const groups = useNavigation()
  const route = useRoute()
  const { t } = useI18n()

  return computed(() => {
    const item = navigationItemFor(groups.value, route.path)
    return item ? t(item.label) : ''
  })
}
