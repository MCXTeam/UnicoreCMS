import assert from 'node:assert/strict'
import { test } from 'node:test'
import { createLoader, vue } from './support/load.mjs'

function loadState(notices = []) {
  return createLoader({ globals: { useNotify: () => ({ error: (error) => notices.push(error) }) } })('composables/useLoadState.ts')
    .useLoadState
}

const deferred = () => {
  const entry = {}
  entry.promise = new Promise((resolve, reject) => Object.assign(entry, { resolve, reject }))
  return entry
}

test('load state: success applies the result and marks the state loaded', async () => {
  const state = loadState()()
  let applied
  const pending = state.run(
    async () => 7,
    (value) => (applied = value),
  )
  assert.equal(state.loading.value, true)
  await pending
  assert.equal(applied, 7)
  assert.equal(state.loading.value, false)
  assert.equal(state.loaded.value, true)
  assert.equal(state.failed.value, false)
})

test('load state: failure reports the error, sets failed and keeps loaded untouched', async () => {
  const notices = []
  const state = loadState(notices)()
  let applied = false
  await state.run(
    () => Promise.reject(Error('boom')),
    () => (applied = true),
  )
  assert.equal(applied, false)
  assert.equal(state.failed.value, true)
  assert.equal(state.loaded.value, false)
  assert.equal(state.loading.value, false)
  assert.equal(notices.length, 1)
})

test('load state: a new run clears the failure before the response arrives', async () => {
  const state = loadState()()
  await state.run(
    () => Promise.reject(Error('boom')),
    () => {},
  )
  const next = deferred()
  const pending = state.run(
    () => next.promise,
    () => {},
  )
  assert.equal(state.failed.value, false)
  assert.equal(state.loading.value, true)
  next.resolve(1)
  await pending
  assert.equal(state.loaded.value, true)
})

test('load state: a stale response neither writes data nor ends loading', async () => {
  const state = loadState()()
  const first = deferred()
  const second = deferred()
  const applied = []
  const stale = state.run(
    () => first.promise,
    (value) => applied.push(value),
  )
  const fresh = state.run(
    () => second.promise,
    (value) => applied.push(value),
  )
  first.resolve('old')
  await stale
  assert.deepEqual(applied, [])
  assert.equal(state.loading.value, true)
  second.resolve('new')
  await fresh
  assert.deepEqual(applied, ['new'])
  assert.equal(state.loading.value, false)
})

test('load state: a stale failure neither reports nor marks the newest run as failed', async () => {
  const notices = []
  const state = loadState(notices)()
  const first = deferred()
  const second = deferred()
  const stale = state.run(
    () => first.promise,
    () => {},
  )
  const fresh = state.run(
    () => second.promise,
    () => {},
  )
  second.resolve(1)
  await fresh
  first.reject(Error('late'))
  await stale
  assert.equal(state.failed.value, false)
  assert.equal(state.loaded.value, true)
  assert.equal(notices.length, 0)
})

test('load state: bindings expose the flags, retry and reset for a table state', async () => {
  const state = loadState()(true)
  assert.equal(state.loading.value, true)
  const retries = []
  const search = vue.ref('ab')
  const bound = state.bindings({ retry: () => retries.push(1), search })
  assert.deepEqual(
    { ...bound.value, onRetry: undefined, onReset: undefined },
    {
      loading: true,
      loaded: false,
      failed: false,
      query: 'ab',
      onRetry: undefined,
      onReset: undefined,
    },
  )
  bound.value.onRetry()
  assert.equal(retries.length, 1)
  bound.value.onReset()
  assert.equal(search.value, '')
  assert.equal(bound.value.query, '')
})

test('load state: bindings without a search use the state query and have no reset', () => {
  const state = loadState()()
  state.query.value = 'applied'
  const bound = state.bindings({ retry: () => {} })
  assert.equal(bound.value.query, 'applied')
  assert.equal(bound.value.onReset, undefined)
})
