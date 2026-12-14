import type { NavGroup, NavItem } from '~/constants/navigation'

export function isRouteActive(path: string, to: string) {
  return to === '/' ? path === '/' : path === to || path.startsWith(to + '/')
}

export function navigationItemFor(groups: NavGroup[], path: string): NavItem | null {
  const active = groups.flatMap((group) => group.items).filter((item) => isRouteActive(path, item.to))

  return active.reduce<NavItem | null>((best, item) => (!best || item.to.length > best.to.length ? item : best), null)
}
