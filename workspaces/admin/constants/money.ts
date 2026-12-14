import type { RevenueReportKey, RevenueTotals } from '~/types/money'

export const REVENUE_PERMISSIONS = {
  servers: 'panel.revenue.read',
  items: 'panel.revenue.items',
  payments: 'panel.revenue.payments',
  createPayment: 'panel.revenue.payments.create',
} as const

export const REVENUE_REPORTS: readonly { key: RevenueReportKey; label: string; permission: string }[] = [
  { key: 'servers', label: 'admin.menu_servers', permission: REVENUE_PERMISSIONS.servers },
  { key: 'items', label: 'admin.revenue_items_title', permission: REVENUE_PERMISSIONS.items },
  { key: 'payments', label: 'admin.payments_title', permission: REVENUE_PERMISSIONS.payments },
  { key: 'top', label: 'admin.payments_top_title', permission: REVENUE_PERMISSIONS.payments },
]

export const REVENUE_TOTAL_COLUMNS: readonly { field: keyof Omit<RevenueTotals, 'real' | 'virtual' | 'purchases'>; label: string }[] = [
  { field: 'products', label: 'admin.menu_catalog' },
  { field: 'kits', label: 'admin.menu_kits' },
  { field: 'groups', label: 'admin.menu_donate_groups' },
  { field: 'permissions', label: 'admin.menu_donate_permissions' },
]

export const REVENUE_API_DATE_FORMAT = 'YYYY-MM-DD'

export const MANUAL_PAYMENT_AMOUNT_MIN = 0.01

export const BONUS_PAYMENT_PERMISSIONS = {
  create: 'panel.payment.bonuses.create',
  update: 'panel.payment.bonuses.update',
  delete: 'panel.payment.bonuses.delete',
} as const

export const VOTE_PERMISSIONS = {
  create: 'panel.votes.create',
  update: 'panel.votes.update',
  delete: 'panel.votes.delete',
} as const

export const PAYMENT_BONUS_ENDPOINT = '/payment/bonuses'

export const VOTE_GIFTS_ENDPOINT = '/cabinet/votes/gifts'

export const PAYMENT_SETTINGS_PERMISSION = 'panel.config.update'

export const PAYMENT_SETTINGS_SECTIONS = [
  { key: 'providers', label: 'admin.payment_gateways_title' },
  { key: 'rates', label: 'admin.payment_rates_title' },
] as const

export const RATES_STALE_AFTER_MS = 3_600_000

export const RATE_MIN = 0.00000001

export const RATE_MAX_FRACTION_DIGITS = 8

export const CURRENCY_CODE_LENGTH = 3

export const FIXED_RATE_CODE = 'RUB'

export const DEFAULT_RATE_CURRENCIES = ['RUB', 'USD', 'EUR', 'CNY'] as const

export const PROVIDER_VALUE_MAX_LENGTH = 4096

export const RECEIPT_FIELDS = ['vat', 'taxSystem', 'paymentSubject', 'paymentMode'] as const

export const TRANSLATABLE_OPTION_VALUES = ['true', 'false', 'checkout', 'headless'] as const

export const PROVIDER_HINTS: Record<string, (values: Record<string, string>) => string> = {
  tebex: (values) => (values.mode === 'headless' ? 'admin.payment_tebex_headless_hint' : 'admin.payment_tebex_checkout_hint'),
  webmoney: () => 'admin.payment_webmoney_hint',
  lava: () => 'admin.payment_lava_hint',
}

export const RATE_MODES = [
  { value: 'cbr', label: 'admin.payment_rates_cbr' },
  { value: 'manual', label: 'admin.payment_rates_manual' },
] as const
