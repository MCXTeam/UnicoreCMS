import type { Permission } from './catalog'

export interface AdminRouteRequirement {
  all: Permission[]
  any?: Permission[]
}

export type AdminRouteAccess = Permission[] | AdminRouteRequirement

export function routeAccessPermissions(access: AdminRouteAccess): Permission[] {
  return Array.isArray(access) ? access : [...access.all, ...(access.any || [])]
}

export const ADMIN_ROUTE_ACCESS: Record<string, AdminRouteAccess> = {
  '/': ['panel.access'],
  '/users': ['panel.users.read'],
  '/punishments': [
    'panel.punishments.read',
    'panel.punishments.issue',
    'panel.punishments.revoke',
    'panel.punishments.sale',
    'panel.punishments.purchases',
    'panel.punishments.groups',
    'panel.punishments.settings',
    'panel.users.ban',
  ],
  '/revenue': { all: ['panel.revenue.access'], any: ['panel.revenue.read', 'panel.revenue.items', 'panel.revenue.payments'] },
  '/roles': ['panel.roles.read'],
  '/referals': ['panel.referals.read'],
  '/config': ['panel.config.read'],
  '/payment-settings': ['panel.config.read'],
  '/locales': ['panel.locales.read'],
  '/api': ['panel.api.read'],
  '/modules': ['panel.extensions.read'],
  '/themes': ['panel.extensions.read'],
  '/licenses': ['panel.extensions.read'],
  '/updates': ['panel.updates.read'],
  '/news': ['panel.news.read', 'panel.news.create', 'panel.news.update', 'panel.news.delete', 'panel.news.delete.many'],
  '/layout': ['panel.layout.read'],
  '/pages': ['panel.pages.read', 'panel.pages.create', 'panel.pages.update', 'panel.pages.delete'],
  '/email': ['panel.email.read'],
  '/servers': ['panel.servers.read', 'panel.servers.create', 'panel.servers.update', 'panel.servers.delete'],
  '/mods': ['panel.mods.read'],
  '/webhooks': ['panel.webhooks.read'],
  '/logs': ['panel.logs.read'],
  '/donate/groups': ['panel.donate.read'],
  '/donate/permissions': ['panel.donate.read'],
  '/donate/kits': ['panel.donate.read'],
  '/donate/periods': ['panel.donate.read'],
  '/store/products': ['panel.store.read'],
  '/store/categories': ['panel.store.read'],
  '/store/kits': ['panel.store.read'],
  '/payment': [
    'panel.payment.bonuses.read',
    'panel.payment.bonuses.create',
    'panel.payment.bonuses.update',
    'panel.payment.bonuses.delete',
  ],
  '/gifts': ['panel.gifts.read'],
  '/votes': ['panel.votes.read', 'panel.votes.create', 'panel.votes.update', 'panel.votes.delete'],
}
