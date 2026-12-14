export const PUNISHMENT_KINDS = ['BAN', 'MUTE', 'WARN', 'KICK', 'JAIL'] as const

export const PUNISHMENT_CATEGORIES = ['GAME', 'ACCOUNT'] as const

export const PUNISHMENT_TABS = ['active', 'history'] as const

export const PUNISHMENT_SECTIONS = {
  cases: 'cases',
  groups: 'groups',
  purchases: 'purchases',
  instances: 'instances',
  settings: 'settings',
} as const

export const PUNISHMENT_PAGE_SIZE = 25

export const PUNISHMENT_REFRESH_MS = 5000

export const PUNISHMENT_TEXT_MAX = 4096

export const PUNISHMENT_PRICE_MAX = 1_000_000_000

export const PUNISHMENT_PRICE_FRACTION_DIGITS = 2

export const PUNISHMENT_GROUP_ID_PATTERN = /^[a-zA-Z0-9_-]{1,64}$/

export const PUNISHMENT_GROUP_DEFAULT_KINDS = ['BAN', 'MUTE']

export const PUNISHMENT_DEFAULT_PRICE = 150

export const RETRYABLE_DELIVERY_STATUSES = ['FAILED', 'UNSUPPORTED', 'CONFLICT']

export const REFUNDABLE_PURCHASE_STATUSES = ['RESERVED', 'REVIEW']
