import assert from 'node:assert/strict'
import { test } from 'node:test'
import { createLoader } from './support/load.mjs'

function lazyTable(api, notices = []) {
  return createLoader({
    overrides: {
      '~/helpers': { sortTransform: (order, field) => `${field}:${order === -1 ? 'DESC' : 'ASC'}` },
      '~/constants/table': { DEFAULT_ROWS: 20 },
    },
    globals: {
      useNuxtApp: () => ({ $api: api }),
      useNotify: () => ({ error: (error) => notices.push(error) }),
    },
  })('composables/useLazyTable.ts').useLazyTable
}

const page = (rows) => ({ data: { data: rows, meta: { totalItems: rows.length } } })

test('lazy table: failed load is a state of its own and retry clears it', async () => {
  let broken = true
  const notices = []
  const table = lazyTable(
    { get: async () => (broken ? Promise.reject(Error('Network Error')) : page([{ id: 1 }])) },
    notices,
  )({ url: '/users' })
  await table.load()
  assert.equal(table.failed.value, true)
  assert.equal(table.loaded.value, false)
  assert.equal(notices.length, 1)
  broken = false
  await table.stateBindings.value.onRetry()
  assert.equal(table.failed.value, false)
  assert.equal(table.loaded.value, true)
  assert.equal(table.items.value.length, 1)
})

test('lazy table: a stale failure does not mark the newest load as failed', async () => {
  const pending = []
  const table = lazyTable({ get: () => new Promise((resolve, reject) => pending.push({ resolve, reject })) })({ url: '/users' })
  const first = table.load()
  const second = table.load()
  pending[1].resolve(page([{ id: 2 }]))
  await second
  pending[0].reject(Error('late'))
  await first
  assert.equal(table.failed.value, false)
  assert.equal(table.items.value[0].id, 2)
})

test('lazy table: query holds the applied search and reset reloads without it', async () => {
  const sent = []
  const table = lazyTable({ get: async (_url, config) => (sent.push(config.params.search), page([])) })({ url: '/users' })
  table.search.value = ' ab '
  assert.equal(table.query.value, '')
  await table.applySearch()
  assert.equal(table.query.value, 'ab')
  await table.stateBindings.value.onReset()
  assert.equal(table.search.value, '')
  assert.equal(table.query.value, '')
  assert.deepEqual(sent, ['ab', undefined])
})

test('lazy table: a whitespace-only search is sent as no search and leaves an empty query', async () => {
  const sent = []
  const table = lazyTable({ get: async (_url, config) => (sent.push(config.params.search), page([])) })({ url: '/users' })
  table.search.value = '   '
  await table.applySearch()
  assert.deepEqual(sent, [undefined])
  assert.equal(table.query.value, '')
})

test('request failure: server errors and dropped connections are told apart from client errors', () => {
  const load = createLoader()
  const { requestFailureOf, isCanceled } = load('utils/http.ts')
  const { REQUEST_FAILURE_KEYS } = load('constants/http.ts')
  assert.equal(requestFailureOf({ response: { status: 500 } }), 'server')
  assert.equal(requestFailureOf({ response: { status: 503 } }), 'server')
  assert.equal(requestFailureOf({ response: { status: 422 } }), null)
  assert.equal(requestFailureOf({ request: {}, code: 'ERR_NETWORK' }), 'network')
  assert.equal(requestFailureOf({ code: 'ERR_CANCELED', request: {} }), null)
  assert.equal(isCanceled({ code: 'ERR_CANCELED' }), true)
  assert.equal(isCanceled(new Error('x')), false)
  assert.equal(isCanceled(null), false)
  assert.equal(requestFailureOf(new TypeError('x')), null)
  assert.equal(requestFailureOf(null), null)
  assert.equal(REQUEST_FAILURE_KEYS.server, 'error.server_failed')
  assert.equal(REQUEST_FAILURE_KEYS.network, 'error.network_failed')
})
