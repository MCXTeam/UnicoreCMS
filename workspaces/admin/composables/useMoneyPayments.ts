import type { UnwrapNestedRefs } from 'vue'
import type { PaymentStatus } from 'unicore-common/payments'
import { DEFAULT_ROWS } from '~/constants/table'
import type { PaymentRow, PaymentTopRow } from '~/types/money'

export function useMoneyPayments() {
  const { $api } = useNuxtApp()
  const { t } = useI18n()
  const notify = useNotify()
  const status = ref<PaymentStatus | null>(null)
  const table = useLazyTable<PaymentRow>({
    url: '/admin/payments',
    rows: DEFAULT_ROWS,
    params: () => paymentStatusParams(status.value),
  })
  const top = ref<PaymentTopRow[]>([])
  const topLoading = ref(false)
  const methods = ref<string[]>([])

  async function loadTop() {
    topLoading.value = true

    try {
      top.value = await $api.get<PaymentTopRow[]>('/admin/payments/top').then((response) => response.data)
    } catch (error) {
      notify.error(error)
    } finally {
      topLoading.value = false
    }
  }

  async function loadMethods() {
    if (methods.value.length) return

    try {
      methods.value = (await $api.get<string[]>('/payment/methods').then((response) => response.data)) ?? []
    } catch (error) {
      notify.error(error)
    }
  }

  const completing = ref<PaymentRow['id'] | null>(null)

  async function complete(payment: PaymentRow): Promise<boolean> {
    if (completing.value !== null) return false
    completing.value = payment.id
    try {
      await $api.patch(`/admin/payments/${payment.id}`, { status: 'paid' })
      notify.success(t('admin.payments_completed'))
      return true
    } catch (error) {
      notify.error(error, 'admin.invalid_data')
      return false
    } finally {
      completing.value = null
    }
  }

  function filterByStatus(value: PaymentStatus | null) {
    status.value = value
    return table.applySearch()
  }

  const refresh = () => Promise.all([table.load(), loadTop()])

  return { status, table, top, topLoading, methods, completing, loadTop, loadMethods, complete, filterByStatus, refresh }
}

export type MoneyPaymentsState = UnwrapNestedRefs<ReturnType<typeof useMoneyPayments>>
