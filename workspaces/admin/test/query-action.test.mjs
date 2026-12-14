import assert from 'node:assert/strict'
import { test } from 'node:test'
import { createLoader, vue } from './support/load.mjs'
import { plain } from './support/plain.mjs'

function harness(initialQuery = {}) {
  const route = vue.reactive({ query: { ...initialQuery } })
  const replaced = []
  const notices = []
  const warnings = []
  const mounted = []
  const navigateTo = async ({ query }, options) => {
    replaced.push({ query: plain(query), options })
    route.query = Object.fromEntries(Object.entries(query).filter(([, value]) => value !== undefined))
  }
  const useQueryAction = createLoader({
    globals: {
      useRoute: () => route,
      navigateTo,
      useNotify: () => ({ error: (error) => notices.push(error), warn: (message) => warnings.push(message) }),
      useI18n: () => ({ t: (key) => key }),
      onMounted: (callback) => mounted.push(callback),
    },
  })('composables/useQueryAction.ts').useQueryAction

  return { route, replaced, notices, warnings, mount: () => Promise.all(mounted.map((callback) => callback())), useQueryAction }
}

const settle = () => new Promise((resolve) => setTimeout(resolve, 0))

test('query action: reads the key on mount, clears it with replace and runs the handler once', async () => {
  const { route, replaced, mount, useQueryAction } = harness({ edit: '15', page: '2' })
  const calls = []
  useQueryAction('edit', (value) => calls.push(value))
  await mount()
  await settle()
  assert.deepEqual(calls, ['15'])
  assert.equal(replaced.length, 1)
  assert.equal(replaced[0].options.replace, true)
  assert.deepEqual(replaced[0].query, { page: '2' })
  assert.deepEqual(plain(route.query), { page: '2' })
})

test('query action: does nothing when the key is absent', async () => {
  const { replaced, mount, useQueryAction } = harness({ page: '2' })
  const calls = []
  useQueryAction('edit', (value) => calls.push(value))
  await mount()
  await settle()
  assert.deepEqual(calls, [])
  assert.equal(replaced.length, 0)
})

test('query action: follows later changes of the key and ignores the cleared address', async () => {
  const { route, mount, useQueryAction } = harness()
  const calls = []
  useQueryAction('rcon', (value) => calls.push(value))
  await mount()
  route.query = { rcon: 'srv-1' }
  await settle()
  route.query = { rcon: 'srv-2' }
  await settle()
  assert.deepEqual(calls, ['srv-1', 'srv-2'])
})

test('query action: waits for readiness and keeps the key in the address until then', async () => {
  const { route, replaced, mount, useQueryAction } = harness({ edit: '7' })
  const ready = vue.ref(false)
  const calls = []
  useQueryAction('edit', (value) => calls.push(value), ready)
  await mount()
  await settle()
  assert.deepEqual(calls, [])
  assert.equal(route.query.edit, '7')
  ready.value = true
  await settle()
  assert.deepEqual(calls, ['7'])
  assert.equal(replaced.length, 1)
})

test('query action: takes the first value of a repeated key', async () => {
  const { mount, useQueryAction } = harness({ section: ['purchases', 'cases'] })
  const calls = []
  useQueryAction('section', (value) => calls.push(value))
  await mount()
  await settle()
  assert.deepEqual(calls, ['purchases'])
})

test('query action: a failing handler is reported and does not break later actions', async () => {
  const { route, notices, mount, useQueryAction } = harness({ edit: '1' })
  const calls = []
  useQueryAction('edit', (value) => {
    calls.push(value)
    if (value === '1') throw new Error('boom')
  })
  await mount()
  await settle()
  assert.equal(notices.length, 1)
  route.query = { edit: '2' }
  await settle()
  assert.deepEqual(calls, ['1', '2'])
})

test('query action: a handler that returns false explains that the link target is unavailable', async () => {
  const { warnings, notices, mount, useQueryAction } = harness({ edit: '404' })
  useQueryAction('edit', () => false)
  await mount()
  await settle()
  assert.deepEqual(warnings, ['admin.link_target_missing'])
  assert.equal(notices.length, 0)
})

test('query action: a handler that opens the target stays silent', async () => {
  const { warnings, mount, useQueryAction } = harness({ edit: '5' })
  useQueryAction('edit', () => undefined)
  await mount()
  await settle()
  assert.deepEqual(warnings, [])
})
