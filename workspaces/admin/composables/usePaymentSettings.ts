import type { GatewayProvider, PaymentRates, PaymentSettingsResponse, RatesSnapshot } from '~/types/money'

export function usePaymentSettings() {
  const { $api } = useNuxtApp()
  const { t } = useI18n()
  const notify = useNotify()
  const providers = ref<GatewayProvider[]>([])
  const rates = ref<PaymentRates>({ mode: 'cbr', baseCurrency: 'RUB', manualRates: { RUB: 1 } })
  const snapshot = ref<RatesSnapshot | null>(null)
  const selected = ref('')
  const draft = ref<GatewayProvider | null>(null)
  const loading = ref(true)
  const loadFailed = ref(false)
  const savingRates = ref(false)
  const savingProvider = ref(false)
  const refreshing = ref(false)

  function select(id: string) {
    const provider = providers.value.find((item) => item.id === id)
    if (!provider) return
    selected.value = id
    draft.value = cloneProvider(provider)
  }

  async function load() {
    loading.value = true
    loadFailed.value = false

    try {
      const { data } = await $api.get<PaymentSettingsResponse>('/admin/payment-settings')
      providers.value = data.providers
      rates.value = data.rates
      snapshot.value = data.snapshot
      if (providers.value.length) select(providers.value[0].id)
    } catch (error) {
      loadFailed.value = true
      notify.error(error, 'admin.payment_load_error')
    } finally {
      loading.value = false
    }
  }

  async function saveRates() {
    savingRates.value = true

    try {
      rates.value = await $api
        .patch<PaymentRates>('/admin/payment-settings/rates', ratesPayload(rates.value))
        .then((response) => response.data)
      notify.success(t('admin.payment_saved'))
    } catch (error) {
      notify.error(error, 'admin.payment_save_error')
    } finally {
      savingRates.value = false
    }
  }

  async function refreshRates() {
    refreshing.value = true

    try {
      snapshot.value = await $api.post<RatesSnapshot>('/admin/payment-settings/rates/refresh').then((response) => response.data)
    } catch (error) {
      notify.error(error, 'admin.payment_rates_error')
    } finally {
      refreshing.value = false
    }
  }

  async function saveProvider() {
    const current = draft.value
    if (!current) return
    savingProvider.value = true

    try {
      const result = await $api
        .patch<GatewayProvider>(`/admin/payment-settings/${current.id}`, providerPayload(current))
        .then((response) => response.data)
      providers.value = providers.value.map((item) => (item.id === result.id ? result : item))
      select(result.id)
      notify.success(t('admin.payment_saved'))
    } catch {
      notify.error(null, 'admin.payment_save_error')
    } finally {
      savingProvider.value = false
    }
  }

  return {
    providers,
    rates,
    snapshot,
    selected,
    draft,
    loading,
    loadFailed,
    savingRates,
    savingProvider,
    refreshing,
    load,
    select,
    saveRates,
    refreshRates,
    saveProvider,
  }
}
