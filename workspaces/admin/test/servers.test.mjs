import assert from 'node:assert/strict'
import { test } from 'node:test'
import { createLoader } from './support/load.mjs'
import { plain } from './support/plain.mjs'

const load = createLoader()
const { serverFormFrom, serverPayload, hasIncompleteInstances, serverSaveFailureKey, modPayload, modFormFrom, sortPayload } =
  load('utils/servers.ts')
const { blankServer, DELIVERY_RCON } = load('constants/servers.ts')

const filled = (overrides = {}) => ({
  ...blankServer(),
  id: 'qa',
  name: 'QA',
  version: '1.21',
  query: { host: '127.0.0.1', port: 25566 },
  table: [
    { title: 'Core', description: 'Forge' },
    { title: 'Mode', description: 'PvE' },
  ],
  instances: [
    { id: 'abc', name: 'Hard', host: '10.0.0.1', port: 0 },
    { name: 'Event', host: '10.0.0.2', port: 25570 },
  ],
  mods: [
    { id: 3, name: 'Botania' },
    { id: 7, name: 'Thaumcraft' },
  ],
  rcon: { host: '10.0.0.1', port: 25575, password: 'secret' },
  ...overrides,
})

test('serverPayload: creation keeps id and drops media and rcon for plugin delivery', () => {
  const payload = serverPayload(filled({ image: 'a.png', icon: 'b.png' }), true)
  assert.equal(payload.id, 'qa')
  assert.equal('image' in payload, false)
  assert.equal('icon' in payload, false)
  assert.equal('rcon' in payload, false)
  assert.deepEqual(payload.mods, [3, 7])
})

test('serverPayload: rcon delivery sends the password only when it was typed', () => {
  const untouched = serverPayload(filled({ delivery_mode: DELIVERY_RCON, rcon: { host: '10.0.0.1', port: 25575, password: null } }), false)
  assert.deepEqual(plain(untouched.rcon), { host: '10.0.0.1', port: 25575 })
  const changed = serverPayload(filled({ delivery_mode: DELIVERY_RCON }), false)
  assert.equal(changed.rcon.password, 'secret')
})

test('serverPayload: update omits id and keeps empty strings', () => {
  const payload = serverPayload(filled({ slogan: '', description: '', content: '' }), false)
  assert.equal('id' in payload, false)
  assert.equal(payload.slogan, '')
  assert.equal(payload.description, '')
  assert.equal(payload.content, '')
})

test('serverPayload: rows and instances get their order as priority', () => {
  const payload = serverPayload(filled(), false)
  assert.deepEqual(
    payload.table.map((row) => row.priority),
    [0, 1],
  )
  assert.deepEqual(
    payload.instances.map((instance) => instance.priority),
    [0, 1],
  )
  assert.equal(payload.instances[0].id, 'abc')
  assert.equal(payload.instances[0].port, null)
  assert.equal(payload.instances[1].id, undefined)
  assert.equal(payload.instances[1].port, 25570)
})

test('serverPayload: rcon settings travel only with rcon delivery', () => {
  const payload = serverPayload(filled({ delivery_mode: DELIVERY_RCON }), false)
  assert.deepEqual({ ...payload.rcon }, { host: '10.0.0.1', port: 25575, password: 'secret' })
})

test('serverFormFrom: missing collections and delivery mode get defaults', () => {
  const form = serverFormFrom({
    id: 'qa',
    name: 'QA',
    table: null,
    instances: null,
    rcon: null,
    delivery_mode: null,
    wipe: 1,
    unknown: 'x',
  })
  assert.deepEqual(plain(form.table), [])
  assert.deepEqual(plain(form.instances), [])
  assert.deepEqual({ ...form.rcon }, { host: null, port: null, password: null })
  assert.equal(form.delivery_mode, 0)
  assert.equal(form.wipe, true)
  assert.equal('unknown' in form, false)
})

test('hasIncompleteInstances: name and host are required', () => {
  assert.equal(hasIncompleteInstances([]), false)
  assert.equal(hasIncompleteInstances([{ name: 'A', host: 'h', port: null }]), false)
  assert.equal(hasIncompleteInstances([{ name: 'A', host: '', port: null }]), true)
  assert.equal(hasIncompleteInstances([{ name: null, host: 'h', port: 1 }]), true)
})

test('serverSaveFailureKey: only a conflict on creation reports a duplicate id', () => {
  assert.equal(serverSaveFailureKey({ response: { status: 409 } }, true), 'admin.server_id_exists')
  assert.equal(serverSaveFailureKey({ response: { status: 409 } }, false), 'admin.invalid_data')
  assert.equal(serverSaveFailureKey(new Error('Network Error'), true), 'admin.invalid_data')
  assert.equal(serverSaveFailureKey(null, true), 'admin.invalid_data')
})

test('mods: payload carries editable fields only', () => {
  const form = modFormFrom({ id: 5, name: 'Botania', link: 'https://x.test', description: '<p>a</p>', icon: 'i.png' })
  assert.deepEqual({ ...form }, { id: 5, name: 'Botania', link: 'https://x.test', description: '<p>a</p>' })
  assert.deepEqual({ ...modPayload(form) }, { name: 'Botania', link: 'https://x.test', description: '<p>a</p>' })
})

test('sortPayload: priority follows position', () => {
  assert.deepEqual(plain(sortPayload([{ id: 'b' }, { id: 'a' }])), {
    items: [
      { id: 'b', priority: 0 },
      { id: 'a', priority: 1 },
    ],
  })
})

function loadComposable(path, { api, notices = [], translate = (key) => key } = {}) {
  return createLoader({
    globals: {
      useNuxtApp: () => ({ $api: api }),
      useNotify: () => ({
        error: (error, key) => notices.push({ severity: 'error', error, key }),
        success: (text) => notices.push({ severity: 'success', text }),
      }),
      useI18n: () => ({ t: translate }),
      sortPayload,
    },
  })(path)
}

test('servers list: failed loading releases spinner and reports error', async () => {
  const notices = []
  const { useServersList } = loadComposable('composables/useServersList.ts', {
    api: {
      get: async () => {
        throw Error('Network Error')
      },
    },
    notices,
  })
  const list = useServersList()
  await assert.doesNotReject(list.load())
  assert.equal(list.loading.value, false)
  assert.equal(list.loaded.value, false)
  assert.equal(notices.at(-1)?.severity, 'error')
})

test('servers list: an older response cannot replace the newest one', async () => {
  const pending = []
  const { useServersList } = loadComposable('composables/useServersList.ts', {
    api: { get: () => new Promise((resolve) => pending.push(resolve)) },
  })
  const list = useServersList()
  const first = list.load()
  const second = list.load()
  pending[1]({ data: [{ id: 'new' }] })
  await second
  pending[0]({ data: [{ id: 'old' }] })
  await first
  assert.equal(list.servers.value[0].id, 'new')
  assert.equal(list.loading.value, false)
})

test('servers list: a failed reorder restores the previous order and reports error', async () => {
  const notices = []
  const posted = []
  const { useServersList } = loadComposable('composables/useServersList.ts', {
    api: {
      get: async () => ({ data: [{ id: 'a' }, { id: 'b' }] }),
      post: async (url, body) => {
        posted.push({ url, body })
        throw Error('Network Error')
      },
    },
    notices,
  })
  const list = useServersList()
  await list.load()
  await list.reorder([{ id: 'b' }, { id: 'a' }])
  assert.deepEqual(plain(posted[0]), {
    url: '/servers/sort',
    body: {
      items: [
        { id: 'b', priority: 0 },
        { id: 'a', priority: 1 },
      ],
    },
  })
  assert.deepEqual(
    list.servers.value.map((server) => server.id),
    ['a', 'b'],
  )
  assert.equal(notices.at(-1)?.severity, 'error')
})

test('servers list: removal reports failure, reloads and returns the result', async () => {
  let loads = 0
  const notices = []
  const { useServersList } = loadComposable('composables/useServersList.ts', {
    api: {
      get: async () => {
        loads++
        return { data: [] }
      },
      delete: async () => {
        throw { response: { status: 409 } }
      },
    },
    notices,
  })
  const list = useServersList()
  assert.equal(await list.remove('qa'), false)
  assert.equal(loads, 1)
  assert.equal(notices.at(-1)?.severity, 'error')
})

test('rcon test: an unsaved server asks to save first and sends nothing', async () => {
  let called = 0
  const { useRconTest } = loadComposable('composables/useRconTest.ts', {
    api: {
      post: async () => {
        called++
      },
    },
  })
  const test = useRconTest(() => null)
  await test.run()
  assert.equal(called, 0)
  assert.equal(test.state.value.ok, false)
  assert.equal(test.state.value.message, 'admin.rcon_save_first')
})

test('rcon test: network failure ends loading with an error message', async () => {
  const { useRconTest } = loadComposable('composables/useRconTest.ts', {
    api: {
      post: async () => {
        throw Error('Network Error')
      },
    },
  })
  const test = useRconTest(() => 'qa')
  await test.run()
  assert.equal(test.state.value.loading, false)
  assert.equal(test.state.value.ok, false)
  assert.equal(test.state.value.message, 'admin.rcon_error')
})

test('rcon test: server answer decides the message and editing invalidates it', async () => {
  const answers = [{ ok: true }, { ok: false, error: 'refused' }]
  const { useRconTest } = loadComposable('composables/useRconTest.ts', { api: { post: async () => ({ data: answers.shift() }) } })
  const test = useRconTest(() => 'qa')
  await test.run()
  assert.equal(test.state.value.message, 'admin.rcon_ok')
  test.invalidate()
  assert.equal(test.state.value.ok, null)
  await test.run()
  assert.equal(test.state.value.message, 'refused')
})

test('rcon queue: failed loading clears items and releases spinner', async () => {
  const notices = []
  const { useRconQueue } = loadComposable('composables/useRconQueue.ts', {
    api: {
      get: async () => {
        throw Error('Network Error')
      },
    },
    notices,
  })
  const queue = useRconQueue(() => 'qa')
  queue.items.value = [{ id: 1 }]
  await queue.load()
  assert.deepEqual(plain(queue.items.value), [])
  assert.equal(queue.loading.value, false)
  assert.equal(notices.at(-1)?.severity, 'error')
})

test('rcon queue: failed retry releases the button and reports the dedicated message', async () => {
  const notices = []
  const { useRconQueue } = loadComposable('composables/useRconQueue.ts', {
    api: {
      post: async () => {
        throw Error('Network Error')
      },
    },
    notices,
  })
  const queue = useRconQueue(() => 'qa')
  await queue.retryFailed()
  assert.equal(queue.retrying.value, false)
  assert.equal(notices.at(-1)?.key, 'admin.rcon_requeue_failed')
})
