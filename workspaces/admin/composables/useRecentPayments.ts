import { DASHBOARD_RECENT_PAYMENTS_LIMIT } from '~/constants/dashboard'
import { useLoadState } from '~/composables/useLoadState'
import type { PaymentRow } from '~/types/money'
import { paymentStatusParams } from '~/utils/money'

export function useRecentPayments() {
  const { $api } = useNuxtApp()
  const items = ref<PaymentRow[]>([])
  const { loading, loaded, failed, run, bindings } = useLoadState()

  const load = () =>
    run(
      () =>
        $api.get<{ data: PaymentRow[] }>('/admin/payments', {
          params: { page: 1, limit: DASHBOARD_RECENT_PAYMENTS_LIMIT, ...paymentStatusParams('paid') },
        }),
      ({ data }) => {
        items.value = data.data
      },
    )

  const stateBindings = bindings({ retry: load })

  return { items, loading, loaded, failed, stateBindings, load }
}
