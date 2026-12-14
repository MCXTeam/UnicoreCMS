import { MANUAL_PAYMENT_METHOD } from 'unicore-common/payments'
import {
  CURRENCY_CODE_LENGTH,
  DEFAULT_RATE_CURRENCIES,
  RATES_STALE_AFTER_MS,
  RECEIPT_FIELDS,
  REVENUE_REPORTS,
  TRANSLATABLE_OPTION_VALUES,
} from '~/constants/money'
import type {
  GatewayField,
  GatewayProvider,
  PaymentDraft,
  PaymentRates,
  RatesSnapshot,
  RevenueItem,
  RevenueItemRow,
  RevenueRange,
  RevenueReport,
  RevenueReportKey,
} from '~/types/money'

export type PermissionCheck = (permission: string) => boolean

export function availableReports(can: PermissionCheck) {
  return REVENUE_REPORTS.filter((report) => can(report.permission))
}

export function resolveReport(reports: readonly { key: RevenueReportKey }[], requested: string): RevenueReportKey | '' {
  return reports.find((report) => report.key === requested)?.key ?? reports[0]?.key ?? ''
}

export function blankRevenueReport(): RevenueReport {
  return { rows: [], total: { real: 0, virtual: 0, purchases: 0, products: 0, kits: 0, groups: 0, permissions: 0 } }
}

export function rangeParams(range: RevenueRange, format: (value: Date) => string): Record<string, string> {
  const params: Record<string, string> = {}

  if (range.from) params.from = format(range.from)
  if (range.to) params.to = format(range.to)

  return params
}

export function normalizeRevenueItems(items: RevenueItem[], typeLabel: (type: string) => string): RevenueItemRow[] {
  return items.map((item, index) => ({
    ...item,
    key: `${item.type}:${item.server ?? ''}:${item.name ?? ''}:${index}`,
    typeLabel: typeLabel(item.type),
  }))
}

export function paymentMethodLabel(method: string | null, manualLabel: string): string {
  if (!method) return '—'

  return method === MANUAL_PAYMENT_METHOD ? manualLabel : method
}

export function paymentStatusParams(status: string | null): Record<string, string> {
  return status ? { 'filter[status]': `$eq:${status}` } : {}
}

export function manualPaymentPayload(draft: PaymentDraft) {
  return {
    username: draft.user?.username,
    amount: draft.amount,
    method: draft.method || undefined,
    paid: draft.paid,
  }
}

export function blankPaymentDraft(): PaymentDraft {
  return { user: null, amount: null, method: null, paid: false }
}

export function isRatesStale(snapshot: RatesSnapshot | null, now = Date.now()): boolean {
  if (!snapshot) return false

  return Boolean(snapshot.stale) || now - snapshot.fetchedAt > RATES_STALE_AFTER_MS
}

export function isCurrencyCode(value: string): boolean {
  return new RegExp(`^[A-Z]{${CURRENCY_CODE_LENGTH}}$`).test(value.toUpperCase())
}

export function addManualRate(rates: PaymentRates, code: string): PaymentRates {
  const normalized = code.toUpperCase()

  if (!isCurrencyCode(normalized) || normalized in rates.manualRates) return rates

  return { ...rates, manualRates: { ...rates.manualRates, [normalized]: 0 } }
}

export function removeManualRate(rates: PaymentRates, code: string): PaymentRates {
  const manualRates = Object.fromEntries(Object.entries(rates.manualRates).filter(([key]) => key !== code))

  return { ...rates, manualRates }
}

export function setManualRate(rates: PaymentRates, code: string, value: number | null): PaymentRates {
  return { ...rates, manualRates: { ...rates.manualRates, [code]: value ?? 0 } }
}

export function ratesPayload(rates: PaymentRates): PaymentRates {
  return { ...rates, baseCurrency: rates.baseCurrency.toUpperCase() }
}

export function snapshotCurrencies(rates: PaymentRates, providers: GatewayProvider[]): string[] {
  const codes = [rates.baseCurrency.toUpperCase(), ...DEFAULT_RATE_CURRENCIES, ...providers.map((provider) => provider.values.currency)]

  return [...new Set(codes)].filter(Boolean)
}

export function missingProviderFields(provider: GatewayProvider): string[] {
  if (!provider.enabled) return []
  return visibleProviderFields(provider)
    .filter(
      (field) => field.required && !String(provider.values[field.key] ?? '').trim() && !(field.secret && provider.configured[field.key]),
    )
    .map((field) => field.key)
}

export function visibleProviderFields(provider: GatewayProvider | null): GatewayField[] {
  if (!provider) return []

  const { values } = provider

  return provider.fields.filter((field) => {
    if (provider.id === 'tebex') {
      if (['publicToken', 'categoryId'].includes(field.key)) return values.mode === 'headless'
      if (field.key === 'projectId') return values.mode === 'checkout'
    }

    return !(RECEIPT_FIELDS as readonly string[]).includes(field.key) || values.receipts === 'true'
  })
}

export function withProviderValue(provider: GatewayProvider, key: string, value: string): GatewayProvider {
  return { ...provider, values: { ...provider.values, [key]: value } }
}

export function providerPayload(provider: GatewayProvider) {
  const { currency } = provider.values
  const values = currency ? { ...provider.values, currency: currency.toUpperCase() } : provider.values

  return { enabled: provider.enabled, values }
}

export function cloneProvider(provider: GatewayProvider): GatewayProvider {
  return JSON.parse(JSON.stringify(provider))
}

export function callbackUrl(apiBase: string, providerId: string): string {
  return `${apiBase.replace(/\/$/, '')}/payment/methods/${providerId}/handler`
}

export function isTranslatableOption(value: string): boolean {
  return (TRANSLATABLE_OPTION_VALUES as readonly string[]).includes(value)
}

export function filterRows<T>(rows: T[], fields: (keyof T)[], query: string): T[] {
  const needle = query.trim().toLowerCase()

  if (!needle) return rows

  return rows.filter((row) =>
    fields.some((field) =>
      String(row[field] ?? '')
        .toLowerCase()
        .includes(needle),
    ),
  )
}
