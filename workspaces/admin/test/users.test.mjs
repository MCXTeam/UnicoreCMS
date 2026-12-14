import assert from 'node:assert/strict'
import { test } from 'node:test'
import { createLoader } from './support/load.mjs'
import { plain } from './support/plain.mjs'

function composable(name, api, { notices = [] } = {}) {
  const globals = {
    ref: (value) => ({ value }),
    useNuxtApp: () => ({ $api: api }),
    useI18n: () => ({ t: (key) => key }),
    useNotify: () => ({
      error: (error) => notices.push({ severity: 'error', error }),
      success: (detail) => notices.push({ severity: 'success', detail }),
    }),
  }
  return createLoader({ globals })(`composables/${name}.ts`)
}

const failing = async () => {
  throw Error('Network Error')
}
const uuid = { value: 'qa' }

for (const [action, flag] of [
  ['load', 'loading'],
  ['saveServer', 'loading'],
  ['saveReal', 'saving'],
  ['saveVirtual', 'saving'],
]) {
  test(`money.${action}: failed request is reported without a stuck loader`, async () => {
    const notices = []
    const refreshed = []
    const { useUserMoney } = composable('useUserMoney', { get: failing, patch: failing }, { notices })
    const money = useUserMoney(uuid, async () => refreshed.push(true))
    money.rows.value = [{ server: { id: 'qa' }, money: 30 }]
    await assert.doesNotReject(money[action]('qa'))
    assert.equal(notices.length, 1)
    assert.equal(notices[0].severity, 'error')
    assert.equal(money[flag].value, false)
    assert.equal(money.rows.value.length, 1)
    assert.equal(refreshed.length, 0)
  })
}

test('money.saveReal: refreshes the profile and confirms after success', async () => {
  const notices = []
  const refreshed = []
  const calls = []
  const { useUserMoney } = composable('useUserMoney', { patch: async (url, body) => calls.push({ url, body }) }, { notices })
  const money = useUserMoney(uuid, async () => refreshed.push(true))
  await money.saveReal(15)
  assert.deepEqual(plain(calls), [{ url: '/cabinet/money/admin', body: { type: 0, amount: 15, uuid: 'qa' } }])
  assert.equal(refreshed.length, 1)
  assert.equal(notices.at(-1).severity, 'success')
  assert.equal(money.saving.value, false)
})

for (const kind of ['groups', 'permissions']) {
  test(`grants.${kind}: failed load, give and revoke release the loader`, async () => {
    const notices = []
    const { useUserGrants } = composable('useUserGrants', { get: failing, post: failing, delete: failing }, { notices })
    const grants = useUserGrants(kind, uuid)
    grants.items.value = [{ id: 1 }]
    await assert.doesNotReject(grants.load())
    assert.equal(grants.loading.value, false)
    assert.equal(await grants.give({ server_id: 'qa' }), false)
    assert.equal(grants.loading.value, false)
    await assert.doesNotReject(grants.revoke(1))
    assert.equal(grants.loading.value, false)
    assert.equal(grants.items.value.length, 1)
    assert.ok(notices.length >= 3)
    assert.ok(notices.every((notice) => notice.severity === 'error'))
  })
}

test('grants.give: posts to the kind endpoint with the user and reloads', async () => {
  const posts = []
  const { useUserGrants } = composable('useUserGrants', {
    get: async () => ({ data: [{ id: 7 }] }),
    post: async (url, body) => posts.push({ url, body }),
  })
  const grants = useUserGrants('permissions', uuid)
  assert.equal(await grants.give({ permission_id: 3 }), true)
  assert.deepEqual(plain(posts), [{ url: '/donates/permissions/admin/give', body: { permission_id: 3, user_uuid: 'qa' } }])
  assert.equal(grants.items.value[0].id, 7)
  assert.equal(grants.loading.value, false)
})

test('warehouse switches ignore older responses and report failed refresh', async () => {
  const pending = []
  const notices = []
  const { useUserWarehouse } = composable(
    'useUserWarehouse',
    { get: () => new Promise((resolve, reject) => pending.push({ resolve, reject })) },
    { notices },
  )
  const warehouse = useUserWarehouse(uuid)
  const first = warehouse.select({ id: 'first' })
  const second = warehouse.select({ id: 'second' })
  pending[1].resolve({ data: [{ id: 'second' }] })
  await second
  pending[0].resolve({ data: [{ id: 'first' }] })
  await first
  assert.equal(warehouse.items.value[0].id, 'second')
  const failed = warehouse.load()
  pending[2].reject(Error('Network Error'))
  await failed
  assert.equal(notices.length, 1)
  assert.equal(warehouse.loading.value, false)
  assert.equal(warehouse.items.value[0].id, 'second')
})

test('warehouse without a server clears the list and never requests', async () => {
  let requested = 0
  const { useUserWarehouse } = composable('useUserWarehouse', { get: async () => requested++ })
  const warehouse = useUserWarehouse(uuid)
  warehouse.items.value = [{ id: 1 }]
  await warehouse.select(null)
  assert.equal(requested, 0)
  assert.equal(warehouse.items.value.length, 0)
  assert.equal(warehouse.loading.value, false)
})

test('warehouse give and remove report failures without a stuck loader', async () => {
  const notices = []
  const { useUserWarehouse } = composable('useUserWarehouse', { get: failing, post: failing, delete: failing }, { notices })
  const warehouse = useUserWarehouse(uuid)
  await warehouse.select({ id: 'qa' })
  assert.equal(await warehouse.give('product', { product_id: 1 }), false)
  assert.equal(warehouse.loading.value, false)
  await assert.doesNotReject(warehouse.remove(1))
  assert.equal(warehouse.loading.value, false)
  assert.ok(notices.every((notice) => notice.severity === 'error'))
})

test('warehouse give posts the kind endpoint with the user and reloads', async () => {
  const posts = []
  const { useUserWarehouse } = composable('useUserWarehouse', {
    get: async () => ({ data: [{ id: 5 }] }),
    post: async (url, body) => posts.push({ url, body }),
  })
  const warehouse = useUserWarehouse(uuid)
  await warehouse.select({ id: 'qa' })
  assert.equal(await warehouse.give('kit', { server_id: 'qa', kit_id: 2 }), true)
  assert.deepEqual(plain(posts), [{ url: '/store/cart/admin/give/kit', body: { server_id: 'qa', kit_id: 2, user_uuid: 'qa' } }])
  assert.equal(warehouse.items.value[0].id, 5)
})

test('hardware formatters give units and skip missing values', () => {
  const { formatMemory, formatFrequency } = createLoader()('utils/hardware.ts')
  assert.equal(formatMemory(17179869184), '16.0 GB')
  assert.equal(formatFrequency(4200000000), '4.20 GHz')
  assert.equal(formatMemory(0), null)
  assert.equal(formatFrequency(undefined), null)
})

test('skin url falls back when the asset has no file', () => {
  const { skinAssetUrl } = createLoader()('utils/skin.ts')
  assert.equal(skinAssetUrl('http://api', { file: 'skins/a.png' }), 'http://api/skins/a.png')
  assert.equal(skinAssetUrl('http://api', null), '/default.png')
  assert.equal(skinAssetUrl('http://api', {}, null), null)
})
