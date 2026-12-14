import assert from 'node:assert/strict'
import { test } from 'node:test'
import { createLoader } from './support/load.mjs'
import { plain } from './support/plain.mjs'

const load = createLoader()
const giftConstants = load('constants/gifts.ts')
const gifts = load('utils/gifts.ts')
const { storeKitPayload, categoryPayload } = load('utils/store.ts')

const references = {
  servers: [{ id: 'main', name: 'Main' }],
  periods: [{ id: 1, name: 'Month' }],
  donateGroups: [{ id: 3, name: 'VIP' }],
  donatePermissions: [
    { id: 5, name: 'Fly', type: 'game' },
    { id: 6, name: 'Badge', type: 'web' },
  ],
}

test('gift fields follow the type and drop the server for web permissions', () => {
  const base = giftConstants.blankGift()
  assert.deepEqual(plain(gifts.giftFields({ ...base, type: 'real' })), ['amount'])
  assert.deepEqual(plain(gifts.giftFields({ ...base, type: 'kit' })), ['server', 'kit'])
  assert.deepEqual(plain(gifts.giftFields({ ...base, type: 'permission', donate_permission: null })), ['period', 'donate_permission'])
  assert.deepEqual(plain(gifts.giftFields({ ...base, type: 'permission', donate_permission: { id: 6, type: 'web' } })), [
    'period',
    'donate_permission',
  ])
  assert.deepEqual(plain(gifts.giftFields({ ...base, type: 'permission', donate_permission: { id: 5, type: 'game' } })), [
    'period',
    'server',
    'donate_permission',
  ])
})

test('gift payload keeps only fields that belong to the type', () => {
  const gift = {
    ...giftConstants.blankGift(),
    promocode: 'QA',
    type: 'product',
    product: { id: 7 },
    kit: { id: 9 },
    server: { id: 'main' },
    period: { id: 1 },
    amount: 2,
    expires: null,
  }
  const payload = gifts.giftPayload(gift)
  assert.equal(payload.product, 7)
  assert.equal(payload.server, 'main')
  assert.equal(payload.amount, 2)
  assert.equal(payload.kit, undefined)
  assert.equal(payload.period, undefined)
  assert.equal('id' in payload, false)
})

test('gift from api resolves references and converts the expiry date', () => {
  const gift = gifts.giftFromApi(
    {
      id: 4,
      promocode: 'X',
      type: 'donate',
      donate_group: { id: 3 },
      server: { id: 'main' },
      period: { id: 1 },
      expires: '2030-01-01T00:00:00.000Z',
      stray: true,
    },
    references,
  )
  assert.equal(gift.donate_group, references.donateGroups[0])
  assert.equal(gift.server, references.servers[0])
  assert.equal(gift.period, references.periods[0])
  assert.equal(Object.prototype.toString.call(gift.expires), '[object Date]')
  assert.equal('stray' in gift, false)
  assert.equal(gifts.giftFromApi({ id: 1, type: 'real' }, references).expires, null)
})

test('kit payload flattens relations and skips empty product rows', () => {
  const payload = storeKitPayload({
    id: 5,
    name: 'Kit',
    servers: [{ id: 'main' }],
    categories: [{ id: 2 }],
    items: [
      { product: { id: 11 }, amount: 3 },
      { product: null, amount: 1 },
    ],
  })
  assert.deepEqual(plain(payload.servers), ['main'])
  assert.deepEqual(plain(payload.categories), [2])
  assert.deepEqual(plain(payload.items), [{ product_id: 11, amount: 3 }])
  assert.equal('id' in payload, false)
  assert.equal('id' in categoryPayload({ id: 1, name: 'C' }), false)
})

function loaders(api, notices) {
  const globals = {
    useNuxtApp: () => ({ $api: api }),
    useNotify: () => ({ error: (error) => notices.push({ severity: 'error', error }) }),
  }
  return (file) => createLoader({ globals })(file)
}

test('gifts: failed loading releases the spinner and reports the error', async () => {
  const notices = []
  const { useRemoteList } = loaders(
    {
      get: async () => {
        throw Error('Network Error')
      },
    },
    notices,
  )('composables/useRemoteList.ts')
  const list = useRemoteList('/cabinet/gifts')
  await assert.doesNotReject(list.load())
  assert.equal(list.loading.value, false)
  assert.equal(list.loaded.value, false)
  assert.equal(notices.at(-1)?.severity, 'error')
})

test('gifts: successful loading fills the list', async () => {
  const { useRemoteList } = loaders({ get: async () => ({ data: [{ id: 1 }] }) }, [])('composables/useRemoteList.ts')
  const list = useRemoteList('/cabinet/gifts')
  await list.load()
  assert.equal(list.items.value.length, 1)
  assert.equal(list.loaded.value, true)
  assert.equal(list.loading.value, false)
})

test('gift references: one failing list reports the error and keeps the previous state', async () => {
  const notices = []
  const { useGiftReferences } = loaders(
    {
      get: async (url) => {
        if (url === '/donates/groups') throw Error('fail')
        return { data: [] }
      },
    },
    notices,
  )('composables/useGiftReferences.ts')
  const loader = useGiftReferences()
  await assert.doesNotReject(loader.load())
  assert.deepEqual(plain(loader.references.value.servers), [])
  assert.equal(notices.length, 1)
})

function removal(api, notices, successes) {
  const confirmed = []
  const globals = {
    useNuxtApp: () => ({ $api: api }),
    useI18n: () => ({ t: (key) => key }),
    useNotify: () => ({ error: (error) => notices.push(error), success: (message) => successes.push(message) }),
    useConfirmAction: () => ({ remove: (options) => confirmed.push(options) }),
  }
  return { confirmed, useBulkRemoval: createLoader({ globals })('composables/useBulkRemoval.ts').useBulkRemoval }
}

test('bulk removal: deletes one row, reloads and reports success', async () => {
  const calls = []
  const successes = []
  const { confirmed, useBulkRemoval } = removal({ delete: async (...args) => calls.push(args) }, [], successes)
  let reloads = 0
  const { remove } = useBulkRemoval({
    url: '/store/kits',
    selected: { value: [] },
    reload: async () => reloads++,
    removedKey: 'one',
    removedManyKey: 'many',
  })
  remove({ id: 4 })
  await confirmed[0].accept()
  assert.equal(calls[0][0], '/store/kits/4')
  assert.deepEqual(plain(successes), ['one'])
  assert.equal(reloads, 1)
})

test('bulk removal: failed request reports the error and still reloads', async () => {
  const notices = []
  const successes = []
  const { confirmed, useBulkRemoval } = removal(
    {
      delete: async () => {
        throw Error('boom')
      },
    },
    notices,
    successes,
  )
  let reloads = 0
  const { removeMany } = useBulkRemoval({
    url: '/cabinet/gifts',
    selected: { value: [{ id: 1 }, { id: 2 }] },
    reload: async () => reloads++,
    removedKey: 'one',
    removedManyKey: 'many',
  })
  removeMany()
  assert.equal(confirmed[0].header, 'admin.delete_many')
  await confirmed[0].accept()
  assert.equal(notices.length, 1)
  assert.equal(successes.length, 0)
  assert.equal(reloads, 1)
})

test('bulk removal: many sends the selected ids to the bulk endpoint', async () => {
  const calls = []
  const { confirmed, useBulkRemoval } = removal({ delete: async (...args) => calls.push(args) }, [], [])
  const { removeMany } = useBulkRemoval({
    url: '/store/categories',
    selected: { value: [{ id: 1 }, { id: 2 }] },
    reload: async () => {},
    removedKey: 'one',
    removedManyKey: 'many',
  })
  removeMany()
  await confirmed[0].accept()
  assert.equal(calls[0][0], '/store/categories/bulk')
  assert.deepEqual(plain(calls[0][1]), { data: { items: [1, 2] } })
})
