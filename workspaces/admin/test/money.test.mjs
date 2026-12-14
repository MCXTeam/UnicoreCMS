import assert from 'node:assert/strict'
import { test } from 'node:test'
import { createLoader, vue } from './support/load.mjs'
import { plain } from './support/plain.mjs'

const EXTERNAL = { 'unicore-common/payments': { MANUAL_PAYMENT_METHOD: 'manual', PAYMENT_STATUSES: ['waiting', 'paid'] } }

const baseLoad = createLoader({ packages: EXTERNAL })
const utils = baseLoad('utils/money.ts')
const constants = baseLoad('constants/money.ts')

function harness(api) {
  const notices = []
  const confirmed = []
  const notify = {
    success: (detail) => notices.push({ severity: 'success', detail }),
    error: (error, fallback) => notices.push({ severity: 'error', error, fallback }),
  }
  const globals = {
    ...utils,
    useNuxtApp: () => ({ $api: api, $moment: (value) => ({ format: (format) => `${format}:${value}` }) }),
    useI18n: () => ({ t: (key) => key }),
    useNotify: () => notify,
    useConfirmAction: () => ({
      remove: ({ accept }) => (confirmed.push('remove'), accept()),
      ask: ({ accept }) => (confirmed.push('ask'), accept()),
    }),
    useLazyTable: () => ({ items: vue.ref([]), page: vue.ref(1), load: async () => {}, applySearch: async () => {} }),
  }
  const load = createLoader({ globals, packages: EXTERNAL, autoImports: { useBulkRemoval: 'composables/useBulkRemoval.ts' } })
  return { notices, confirmed, load }
}

const failing =
  (message = 'Network Error') =>
  async () => {
    throw Error(message)
  }

test('revenue offers only permitted reports and falls back to an available one', () => {
  const can = (granted) => (permission) => granted.includes(permission)
  const reports = utils.availableReports(can(['panel.revenue.payments']))
  assert.deepEqual(
    Array.from(reports, (report) => report.key),
    ['payments', 'top'],
  )
  assert.equal(utils.resolveReport(reports, 'servers'), 'payments')
  assert.equal(utils.resolveReport(reports, 'top'), 'top')
  const itemsOnly = utils.availableReports(can(['panel.revenue.items']))
  assert.equal(utils.resolveReport(itemsOnly, 'payments'), 'items')
  assert.equal(utils.resolveReport(utils.availableReports(can([])), 'servers'), '')
})

test('range params skip empty dates and format the rest', () => {
  assert.deepEqual({ ...utils.rangeParams({ from: null, to: null }, String) }, {})
  assert.deepEqual({ ...utils.rangeParams({ from: 'a', to: null }, (value) => `f:${value}`) }, { from: 'f:a' })
  assert.deepEqual({ ...utils.rangeParams({ from: 'a', to: 'b' }, (value) => value) }, { from: 'a', to: 'b' })
})

test('revenue items get unique keys and a translated type', () => {
  const rows = utils.normalizeRevenueItems(
    [
      { type: 'kit', server: null, name: 'Start', count: 1, real: 1, virtual: 0 },
      { type: 'kit', server: null, name: 'Start', count: 2, real: 2, virtual: 0 },
    ],
    (type) => `label:${type}`,
  )
  assert.equal(rows[0].typeLabel, 'label:kit')
  assert.notEqual(rows[0].key, rows[1].key)
})

test('payment filters and the manual payment body match the API contract', () => {
  assert.deepEqual({ ...utils.paymentStatusParams(null) }, {})
  assert.deepEqual({ ...utils.paymentStatusParams('paid') }, { 'filter[status]': '$eq:paid' })
  const payload = utils.manualPaymentPayload({ user: { uuid: 'u', username: 'qa' }, amount: 50, method: '', paid: true })
  assert.equal(payload.username, 'qa')
  assert.equal(payload.method, undefined)
  assert.equal(payload.paid, true)
  assert.equal(utils.paymentMethodLabel('manual', 'Вручную'), 'Вручную')
  assert.equal(utils.paymentMethodLabel('yookassa', 'Вручную'), 'yookassa')
  assert.equal(utils.paymentMethodLabel(null, 'Вручную'), '—')
})

test('reward rows are searched across the listed fields only', () => {
  const rows = [
    { id: 1, place: 1, bonus: 100, icon: 'secret' },
    { id: 2, place: 12, bonus: 5, icon: null },
  ]
  assert.equal(utils.filterRows(rows, ['id', 'place', 'bonus'], '  ').length, 2)
  assert.deepEqual(
    utils.filterRows(rows, ['id', 'place', 'bonus'], '12').map((row) => row.id),
    [2],
  )
  assert.equal(utils.filterRows(rows, ['id', 'place', 'bonus'], 'secret').length, 0)
})

test('tebex shows only the fields of its mode and receipt fields need receipts on', () => {
  const field = (key) => ({ key })
  const tebex = { id: 'tebex', values: { mode: 'headless' }, fields: ['publicToken', 'categoryId', 'projectId', 'privateKey'].map(field) }
  assert.deepEqual(
    utils.visibleProviderFields(tebex).map((item) => item.key),
    ['publicToken', 'categoryId', 'privateKey'],
  )
  tebex.values.mode = 'checkout'
  assert.deepEqual(
    utils.visibleProviderFields(tebex).map((item) => item.key),
    ['projectId', 'privateKey'],
  )
  const receipts = { id: 'x', values: { receipts: 'false' }, fields: ['vat', 'secret'].map(field) }
  assert.deepEqual(
    utils.visibleProviderFields(receipts).map((item) => item.key),
    ['secret'],
  )
  receipts.values.receipts = 'true'
  assert.deepEqual(
    utils.visibleProviderFields(receipts).map((item) => item.key),
    ['vat', 'secret'],
  )
  assert.equal(utils.visibleProviderFields(null).length, 0)
})

test('manual rates accept only new three-letter codes and RUB stays removable only by code', () => {
  const rates = { mode: 'manual', baseCurrency: 'rub', manualRates: { RUB: 1 } }
  assert.equal(utils.addManualRate(rates, 'usd').manualRates.USD, 0)
  assert.equal(utils.addManualRate(rates, 'RUB'), rates)
  assert.equal(utils.addManualRate(rates, 'US'), rates)
  assert.equal(utils.isCurrencyCode('eur'), true)
  assert.equal(utils.isCurrencyCode('e1r'), false)
  assert.deepEqual({ ...utils.removeManualRate({ ...rates, manualRates: { RUB: 1, USD: 2 } }, 'USD').manualRates }, { RUB: 1 })
  assert.equal(utils.ratesPayload(rates).baseCurrency, 'RUB')
  assert.equal(utils.setManualRate(rates, 'USD', null).manualRates.USD, 0)
})

test('provider payload uppercases the currency and the callback url has no double slash', () => {
  const provider = { id: 'a', enabled: true, values: { currency: 'rub', secret: 'x' } }
  assert.equal(utils.providerPayload(provider).values.currency, 'RUB')
  assert.equal(utils.providerPayload({ ...provider, values: { secret: 'x' } }).values.currency, undefined)
  assert.equal(utils.withProviderValue(provider, 'secret', 'y').values.secret, 'y')
  assert.equal(utils.callbackUrl('https://api.test/', 'lava'), 'https://api.test/payment/methods/lava/handler')
  assert.notEqual(utils.cloneProvider(provider), provider)
})

test('rates are stale after an hour or when the server says so', () => {
  const now = 10_000_000
  assert.equal(utils.isRatesStale(null, now), false)
  assert.equal(utils.isRatesStale({ fetchedAt: now - 1000 }, now), false)
  assert.equal(utils.isRatesStale({ fetchedAt: now - constants.RATES_STALE_AFTER_MS - 1 }, now), true)
  assert.equal(utils.isRatesStale({ fetchedAt: now, stale: true }, now), true)
  assert.equal(
    utils.snapshotCurrencies({ baseCurrency: 'kzt' }, [{ values: { currency: 'USD' } }, { values: {} }]).join(),
    'KZT,RUB,USD,EUR,CNY',
  )
})

for (const [name, url] of [
  ['bonuses', '/payment/bonuses'],
  ['votes', '/cabinet/votes/gifts'],
]) {
  test(`${name}: failed loading releases the spinner and reports the error`, async () => {
    const { notices, load } = harness({ get: failing() })
    const rewards = load('composables/useMoneyRewards.ts').useMoneyRewards(url, { searchFields: ['id'] })
    await assert.doesNotReject(rewards.load())
    assert.equal(rewards.loading.value, false)
    assert.equal(rewards.loaded.value, false)
    assert.equal(notices.at(-1).severity, 'error')
  })
}

test('a saved bonus reports success once even when the following reload fails', async () => {
  const calls = []
  const { notices, load } = harness({
    post: async (url, body) => calls.push(['post', url, { ...body }]),
    get: failing(),
  })
  const rewards = load('composables/useMoneyRewards.ts').useMoneyRewards('/payment/bonuses', { searchFields: ['id'] })
  assert.equal(await rewards.save({ id: null, amount: 200, bonus: 10 }), true)
  await rewards.load()
  assert.deepEqual(calls, [['post', '/payment/bonuses', { amount: 200, bonus: 10 }]])
  assert.equal(rewards.saving.value, false)
  assert.equal(rewards.loading.value, false)
  assert.equal(notices.filter((notice) => notice.severity === 'success').length, 1)
  assert.equal(notices.filter((notice) => notice.severity === 'error').length, 1)
})

test('editing patches by id without sending the id, and a failed save keeps the dialog open', async () => {
  const calls = []
  const { notices, load } = harness({
    patch: async (url, body) => {
      calls.push([url, { ...body }])
      if (body.place === 99) throw Error('Bad')
    },
  })
  const rewards = load('composables/useMoneyRewards.ts').useMoneyRewards('/cabinet/votes/gifts', { searchFields: ['id'] })
  assert.equal(await rewards.save({ id: 7, place: 2, bonus: 5 }), true)
  assert.deepEqual(calls[0], ['/cabinet/votes/gifts/7', { place: 2, bonus: 5 }])
  assert.equal(await rewards.save({ id: 7, place: 99, bonus: 5 }), false)
  assert.equal(rewards.saving.value, false)
  assert.equal(notices.at(-1).fallback, 'admin.invalid_data')
})

test('a failed delete is reported and the list is reloaded anyway', async () => {
  let reloads = 0
  const { notices, confirmed, load } = harness({
    delete: failing(),
    get: async () => (reloads++, { data: [] }),
  })
  const rewards = load('composables/useMoneyRewards.ts').useMoneyRewards('/payment/bonuses', { searchFields: ['id'] })
  rewards.remove({ id: 3 })
  await new Promise((resolve) => setImmediate(resolve))
  assert.deepEqual(confirmed, ['remove'])
  assert.equal(notices.at(-1).severity, 'error')
  assert.equal(reloads, 1)
})

test('revenue: a failed refresh keeps existing data and reports once', async () => {
  let fail = false
  const { notices, load } = harness({
    get: async (url) => {
      if (fail) throw Error('Network Error')
      return {
        data: url.endsWith('/items')
          ? [{ type: 'kit', server: null, name: 'A', count: 1, real: 1, virtual: 0 }]
          : { rows: [{ server: 's' }], total: { real: 5 } },
      }
    },
  })
  const revenue = load('composables/useMoneyRevenue.ts').useMoneyRevenue({ report: () => true, items: () => true })
  await revenue.load()
  assert.equal(revenue.items.value.length, 1)
  fail = true
  await assert.doesNotReject(revenue.load())
  assert.equal(revenue.loading.value, false)
  assert.equal(revenue.report.value.rows.length, 1)
  assert.equal(revenue.items.value.length, 1)
  assert.equal(notices.length, 1)
})

test('revenue requests only the endpoints the user may read', async () => {
  const urls = []
  const { load } = harness({
    get: async (url) => {
      urls.push(url)
      return { data: [] }
    },
  })
  await load('composables/useMoneyRevenue.ts')
    .useMoneyRevenue({ report: () => false, items: () => true })
    .load()
  assert.deepEqual(urls, ['/admin/dashboard/revenue/items'])
})

test('revenue: an older response cannot replace the newest one', async () => {
  const pending = []
  const { load } = harness({ get: (url) => new Promise((resolve) => pending.push({ url, resolve })) })
  const revenue = load('composables/useMoneyRevenue.ts').useMoneyRevenue({ report: () => true, items: () => false })
  const first = revenue.load()
  const second = revenue.load()
  pending[1].resolve({ data: { rows: [{ server: 'new' }], total: {} } })
  await second
  pending[0].resolve({ data: { rows: [{ server: 'old' }], total: {} } })
  await first
  assert.equal(revenue.report.value.rows[0].server, 'new')
  assert.equal(revenue.loading.value, false)
})

test('completing a payment reports success or failure and returns the outcome', async () => {
  let fail = false
  const { notices, load } = harness({
    patch: async () => {
      if (fail) throw Error('Boom')
    },
  })
  const payments = load('composables/useMoneyPayments.ts').useMoneyPayments()
  assert.equal(await payments.complete({ id: 4 }), true)
  assert.equal(notices.at(-1).severity, 'success')
  fail = true
  assert.equal(await payments.complete({ id: 4 }), false)
  assert.equal(notices.at(-1).severity, 'error')
})

test('payment top and methods: failures release the loader and are reported', async () => {
  const { notices, load } = harness({ get: failing() })
  const payments = load('composables/useMoneyPayments.ts').useMoneyPayments()
  await assert.doesNotReject(payments.loadTop())
  await assert.doesNotReject(payments.loadMethods())
  assert.equal(payments.topLoading.value, false)
  assert.equal(notices.length, 2)
})

test('payment settings: a failed load is flagged, reported and releases the loader', async () => {
  const { notices, load } = harness({ get: failing() })
  const settings = load('composables/usePaymentSettings.ts').usePaymentSettings()
  await assert.doesNotReject(settings.load())
  assert.equal(settings.loading.value, false)
  assert.equal(settings.loadFailed.value, true)
  assert.equal(notices.at(-1).fallback, 'admin.payment_load_error')
})

test('payment settings: saving a provider replaces it and keeps it selected', async () => {
  const provider = { id: 'lava', name: 'Lava', enabled: false, values: { currency: 'rub' }, configured: {}, fields: [] }
  const { notices, load } = harness({
    get: async () => ({
      data: { providers: [provider], rates: { mode: 'cbr', baseCurrency: 'RUB', manualRates: { RUB: 1 } }, snapshot: null },
    }),
    patch: async (url, body) => ({ data: { ...provider, enabled: body.enabled, values: body.values } }),
  })
  const settings = load('composables/usePaymentSettings.ts').usePaymentSettings()
  await settings.load()
  assert.equal(settings.selected.value, 'lava')
  settings.draft.value = { ...settings.draft.value, enabled: true }
  await settings.saveProvider()
  assert.equal(settings.providers.value[0].enabled, true)
  assert.equal(settings.providers.value[0].values.currency, 'RUB')
  assert.equal(settings.draft.value.enabled, true)
  assert.equal(settings.savingProvider.value, false)
  assert.equal(notices.at(-1).severity, 'success')
})

test('payment settings: failed saves keep the draft and report the save error', async () => {
  const provider = { id: 'lava', name: 'Lava', enabled: false, values: { currency: 'RUB' }, configured: {}, fields: [] }
  const { notices, load } = harness({
    get: async () => ({
      data: { providers: [provider], rates: { mode: 'manual', baseCurrency: 'RUB', manualRates: { RUB: 1 } }, snapshot: null },
    }),
    patch: failing(),
    post: failing(),
  })
  const settings = load('composables/usePaymentSettings.ts').usePaymentSettings()
  await settings.load()
  settings.draft.value = { ...settings.draft.value, enabled: true }
  await settings.saveProvider()
  await settings.saveRates()
  await settings.refreshRates()
  assert.equal(settings.draft.value.enabled, true)
  assert.equal(settings.providers.value[0].enabled, false)
  assert.deepEqual([settings.savingProvider.value, settings.savingRates.value, settings.refreshing.value], [false, false, false])
  assert.deepEqual(
    notices.map((notice) => notice.fallback),
    ['admin.payment_save_error', 'admin.payment_save_error', 'admin.payment_rates_error'],
  )
})

test('gateway form lists required fields left empty only while the gateway is enabled', () => {
  const provider = {
    id: 'qa',
    enabled: true,
    values: { shopId: '', secretKey: '', note: '' },
    configured: { secretKey: true },
    fields: [
      { key: 'shopId', required: true },
      { key: 'secretKey', required: true, secret: true },
      { key: 'note' },
    ],
  }
  assert.deepEqual(plain(utils.missingProviderFields(provider)), ['shopId'])
  assert.deepEqual(plain(utils.missingProviderFields({ ...provider, enabled: false })), [])
  assert.deepEqual(plain(utils.missingProviderFields({ ...provider, values: { ...provider.values, shopId: 'shop' } })), [])
})
