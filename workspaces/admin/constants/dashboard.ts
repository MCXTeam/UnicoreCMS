export type DashboardSection = 'payments' | 'purchases' | 'users' | 'online_records'

export type DashboardPeriod = 'week' | 'month' | 'year'

export interface DashboardMetric {
  section: DashboardSection
  label: string
  icon: string
  field: 'count' | 'amount'
  aggregate: 'sum' | 'max'
  money?: boolean
}

export const DASHBOARD_METRICS: DashboardMetric[] = [
  { section: 'payments', label: 'admin.stat_income', icon: 'pi pi-wallet', field: 'amount', aggregate: 'sum', money: true },
  { section: 'purchases', label: 'admin.stat_purchases', icon: 'pi pi-shopping-cart', field: 'count', aggregate: 'sum' },
  { section: 'users', label: 'admin.menu_users', icon: 'pi pi-users', field: 'count', aggregate: 'sum' },
  { section: 'online_records', label: 'admin.stat_record_online', icon: 'pi pi-bolt', field: 'amount', aggregate: 'max' },
]

interface DashboardPeriodConfig {
  label: string
  series: 'days' | 'month' | 'months'
  unit: 'day' | 'month'
  format: string
  lastPointLabel: string
}

export const DASHBOARD_PERIODS: Record<DashboardPeriod, DashboardPeriodConfig> = {
  week: { label: 'admin.period_week', series: 'days', unit: 'day', format: 'dd D', lastPointLabel: 'admin.today' },
  month: { label: 'admin.period_month', series: 'month', unit: 'day', format: 'D MMM', lastPointLabel: 'admin.today' },
  year: { label: 'admin.period_year', series: 'months', unit: 'month', format: 'MMM', lastPointLabel: 'admin.this_month' },
}

export const DASHBOARD_RECENT_PAYMENTS_LIMIT = 5
