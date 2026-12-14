import { ADMIN_ROUTE_ACCESS, type AdminRouteAccess } from 'unicore-common/permissions'
import { adminAccess } from 'unicore-api/admin'

export const SUPERUSER_ONLY = 'superuser'

export const FORBIDDEN_PAGE = '/forbidden'
export const FORBIDDEN_FROM_QUERY = 'from'

export type RouteAccess = typeof SUPERUSER_ONLY | AdminRouteAccess

export function routeAccess(path: string): RouteAccess | null {
  const routes: Record<string, RouteAccess> = { ...ADMIN_ROUTE_ACCESS, ...adminAccess() }

  if (routes[path]) return routes[path]

  const parent = Object.keys(routes)
    .filter((route) => route !== '/' && path.startsWith(route + '/'))
    .sort((a, b) => b.length - a.length)[0]

  return parent ? routes[parent] : null
}
