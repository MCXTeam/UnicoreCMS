import assert from 'node:assert/strict'
import { test } from 'node:test'
import { createLoader } from './support/load.mjs'
function lazyTable() {
  const overrides = {
    '~/helpers': { sortTransform: (order, field) => `${field}:${order === -1 ? 'DESC' : 'ASC'}` },
    '~/constants/table': { DEFAULT_ROWS: 20 },
  }
  return (api, notices) =>
    createLoader({
      overrides,
      globals: {
        useNuxtApp: () => ({ $api: api }),
        useNotify: () => ({ error: (error) => notices.push({ severity: 'error', error }) }),
      },
    })('composables/useLazyTable.ts').useLazyTable
}
test('lazy table: failed loading releases spinner and reports error', async () => {
  const notices = []
  let called = 0
  const useLazyTable = lazyTable()(
    {
      get: async () => {
        called++
        throw Error('Network Error')
      },
    },
    notices,
  )
  const table = useLazyTable({ url: '/store/products', sortBy: 'id:DESC' })
  await assert.doesNotReject(table.load())
  assert.ok(called > 0)
  assert.equal(table.loading.value, false)
  assert.equal(table.loaded.value, false)
  assert.equal(notices.at(-1)?.severity, 'error')
})
test('lazy table: an older response cannot replace the newest page', async () => {
  const pending = []
  const useLazyTable = lazyTable()({ get: () => new Promise((resolve) => pending.push(resolve)) }, [])
  const table = useLazyTable({ url: '/store/products' })
  const first = table.load()
  table.sortBy.value = 'name:ASC'
  const second = table.load()
  pending[1]({ data: { data: [{ id: 2 }], meta: { totalItems: 1 } } })
  await second
  pending[0]({ data: { data: [{ id: 1 }], meta: { totalItems: 9 } } })
  await first
  assert.equal(table.items.value[0].id, 2)
  assert.equal(table.total.value, 1)
  assert.equal(table.loading.value, false)
})

test('page size options never exceed the server page limit', () => {
  const { ROWS_PER_PAGE_OPTIONS, SERVER_PAGE_LIMIT, DEFAULT_ROWS } = createLoader()('constants/table.ts')
  assert.ok(ROWS_PER_PAGE_OPTIONS.every((rows) => rows <= SERVER_PAGE_LIMIT))
  assert.ok(ROWS_PER_PAGE_OPTIONS.includes(DEFAULT_ROWS))
})
