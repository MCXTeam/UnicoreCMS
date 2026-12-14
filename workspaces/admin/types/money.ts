import type { PaymentStatus } from 'unicore-common/payments'

export type RevenueReportKey = 'servers' | 'items' | 'payments' | 'top'

export interface RevenueTotals {
  real: number
  virtual: number
  purchases: number
  products: number
  kits: number
  groups: number
  permissions: number
}

export interface RevenueServerRow extends RevenueTotals {
  server: string | null
  name: string | null
}

export interface RevenueReport {
  rows: RevenueServerRow[]
  total: RevenueTotals
}

export interface RevenueItem {
  type: string
  server: string | null
  name: string | null
  count: number
  real: number
  virtual: number
}

export interface RevenueItemRow extends RevenueItem {
  key: string
  typeLabel: string
}

export interface RevenueRange {
  from: Date | null
  to: Date | null
}

export interface PaymentPlayer {
  uuid: string
  username: string
}

export interface PaymentRow {
  id: number
  created: string
  amount: number
  method: string | null
  status: PaymentStatus
  user: PaymentPlayer | null
}

export interface PaymentTopRow extends PaymentPlayer {
  total: number
  payments: number
}

export interface PaymentDraft {
  user: PaymentPlayer | null
  amount: number | null
  method: string | null
  paid: boolean
}

export interface PaymentBonusRow {
  id: number
  amount: number
  bonus: number
  icon: string | null
}

export interface VoteGiftRow {
  id: number
  place: number
  bonus: number
}

export interface PaymentBonusDraft {
  id: number | null
  amount: number | null
  bonus: number | null
}

export interface VoteGiftDraft {
  id: number | null
  place: number | null
  bonus: number | null
}

export interface GatewayField {
  key: string
  secret?: boolean
  required?: boolean
  options?: string[]
}

export interface GatewayProvider {
  id: string
  name: string
  docs: string
  enabled: boolean
  values: Record<string, string>
  configured: Record<string, boolean>
  fields: GatewayField[]
}

export interface RatesSnapshot {
  date: string
  fetchedAt: number
  rates: Record<string, number>
  stale?: boolean
}

export interface PaymentRates {
  mode: string
  baseCurrency: string
  manualRates: Record<string, number>
}

export interface PaymentSettingsResponse {
  providers: GatewayProvider[]
  rates: PaymentRates
  snapshot: RatesSnapshot | null
}
