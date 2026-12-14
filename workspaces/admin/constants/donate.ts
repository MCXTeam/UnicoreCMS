import type { DonateGroup, DonateKit, DonatePeriod, DonatePermission, DonatePermissionType, DonatePricing } from '~/types/donate'

export const DONATE_URLS = {
  groups: '/donates/groups',
  permissions: '/donates/permissions',
  kits: '/donates/group-kits',
  periods: '/donates/periods',
  servers: '/servers',
  roles: '/admin/roles',
} as const

export const PERMISSION_TYPES: { value: DonatePermissionType; label: string }[] = [
  { value: 'game', label: 'admin.perm_type_game' },
  { value: 'web', label: 'admin.perm_type_web' },
  { value: 'kit', label: 'admin.menu_kits' },
]

export const WEB_PERMISSION_TYPE: DonatePermissionType = 'web'

export const KIT_PERMISSION_TYPE: DonatePermissionType = 'kit'

export const SERVER_BOUND_TYPES: DonatePermissionType[] = ['game', 'kit']

export const PRICE_RULES = 'required|min:0.01'
export const SALE_RULES = 'min_value:0|max_value:99'
export const PERCENT_RULES = 'min_value:0|max_value:100'

export const blankPricing = (): DonatePricing => ({
  purchasable: true,
  price: null,
  sale: null,
  virtual_percent: null,
  referal_percent: null,
  hidden: false,
  giftable: true,
  regiftable: true,
})

export const blankGroup = (): DonateGroup => ({
  id: null,
  name: null,
  ingame_id: null,
  description: null,
  icon: null,
  features: [],
  servers: [],
  web_perms: [],
  web_role_id: null,
  kits: [],
  periods: [],
  color: null,
  ...blankPricing(),
})

export const blankPermission = (): DonatePermission => ({
  id: null,
  name: null,
  description: null,
  type: 'game',
  servers: [],
  kits: [],
  periods: [],
  perms: [],
  web_perms: [],
  web_role_id: null,
  ...blankPricing(),
})

export const blankKit = (): DonateKit => ({
  id: null,
  name: null,
  description: null,
  servers: [],
})

export const blankPeriod = (): DonatePeriod => ({
  id: null,
  name: null,
  expire: null,
  multiplier: 1,
})

export const donateSections = (original: boolean) => [
  { key: 'main', label: 'admin.section_main', icon: 'pi pi-info-circle', hidden: !original },
  { key: 'content', label: 'admin.section_content', icon: 'pi pi-align-left', hidden: !original },
  { key: 'price', label: 'admin.section_price', icon: 'pi pi-wallet', hidden: !original },
  { key: 'translation', label: 'admin.section_translation', icon: 'pi pi-language', hidden: original },
]
