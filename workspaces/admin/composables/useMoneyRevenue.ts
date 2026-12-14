import { REVENUE_API_DATE_FORMAT } from '~/constants/money'
import type { RevenueItem, RevenueItemRow, RevenueRange, RevenueReport } from '~/types/money'

interface RevenueAccess {
  report: () => boolean
  items: () => boolean
}

export function useMoneyRevenue(access: RevenueAccess) {
  const { $api, $moment } = useNuxtApp()
  const { t } = useI18n()
  const notify = useNotify()
  const loading = ref(false)
  const range = ref<RevenueRange>({ from: null, to: null })
  const report = ref<RevenueReport>(blankRevenueReport())
  const items = ref<RevenueItemRow[]>([])
  let generation = 0

  async function load() {
    const current = ++generation
    loading.value = true

    try {
      const params = rangeParams(range.value, (value) => $moment(value).format(REVENUE_API_DATE_FORMAT))
      const [nextReport, nextItems] = await Promise.all([
        access.report() ? $api.get<RevenueReport>('/admin/dashboard/revenue', { params }).then((response) => response.data) : report.value,
        access.items() ? $api.get<RevenueItem[]>('/admin/dashboard/revenue/items', { params }).then((response) => response.data) : [],
      ])

      if (current !== generation) return
      report.value = nextReport
      items.value = normalizeRevenueItems(nextItems, (type) => t(`admin.revenue_type_${type}`))
    } catch (error) {
      if (current === generation) notify.error(error)
    } finally {
      if (current === generation) loading.value = false
    }
  }

  return { loading, range, report, items, load }
}
