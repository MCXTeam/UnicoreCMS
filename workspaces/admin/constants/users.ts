import type { StockKind, UserGrantKind } from '~/types/users'

export const USER_ACCESS = {
  canReadHardware: 'panel.users.hardware.read',
  canResetTwoFactor: 'panel.users.twofactor.reset',
  canCloseSessions: 'panel.users.sessions.revoke',
  canEditSkin: 'panel.users.skin',
  canEditCloak: 'panel.users.cloak',
  canReadDonate: 'panel.donate.read',
  canBalanceReal: 'panel.users.balance.real',
  canBalanceBonus: 'panel.users.balance.bonus',
  canMoneyServers: 'panel.users.money',
  canGive: 'panel.users.give',
  canDonate: 'panel.users.donate',
} as const

export const USER_FIELD_ACCESS = {
  canEditPassword: 'password',
} as const

export const USER_MAIN_COLUMN_MIN = 420
export const USER_MAIN_GAP = 20

export const USER_TAB = {
  main: 'main',
  hardware: 'hardware',
  economy: 'economy',
} as const

export const USER_GRANTS: Record<
  UserGrantKind,
  { list: (uuid: string) => string; base: string; revokedKey: string; givenKey: string; revokeHeaderKey: string }
> = {
  groups: {
    list: (uuid) => `/donates/groups/admin/${uuid}`,
    base: '/donates/groups/admin',
    revokedKey: 'admin.group_revoked',
    givenKey: 'admin.group_given',
    revokeHeaderKey: 'admin.group_revoke',
  },
  permissions: {
    list: (uuid) => `/donates/permissions/admin/${uuid}`,
    base: '/donates/permissions/admin',
    revokedKey: 'admin.permission_revoked',
    givenKey: 'admin.permission_given',
    revokeHeaderKey: 'admin.permission_revoke',
  },
}

export const USER_STOCK: Record<StockKind, { headerKey: string; labelKey: string; searchUrl: string; giveUrl: string; givenKey: string }> =
  {
    product: {
      headerKey: 'admin.give_product_dialog',
      labelKey: 'cabinet.product',
      searchUrl: '/store/products',
      giveUrl: '/store/cart/admin/give/product',
      givenKey: 'admin.user_product_given',
    },
    kit: {
      headerKey: 'admin.give_kit_dialog',
      labelKey: 'store.kit',
      searchUrl: '/store/kits',
      giveUrl: '/store/cart/admin/give/kit',
      givenKey: 'admin.user_kit_given',
    },
  }

export const WEB_PERMISSION_TYPE = 'web'

export const USER_SORT_OPTIONS = [
  { value: 'created:-1', field: 'created', order: -1, labelKey: 'admin.users_sort_new' },
  { value: 'created:1', field: 'created', order: 1, labelKey: 'admin.users_sort_old' },
  { value: 'username:1', field: 'username', order: 1, labelKey: 'admin.users_sort_name_asc' },
  { value: 'username:-1', field: 'username', order: -1, labelKey: 'admin.users_sort_name_desc' },
  { value: 'email:1', field: 'email', order: 1, labelKey: 'admin.users_sort_email' },
] as const
