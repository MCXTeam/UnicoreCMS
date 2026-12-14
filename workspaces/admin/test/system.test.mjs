import assert from 'node:assert/strict'
import { test } from 'node:test'
import { createLoader } from './support/load.mjs'
import { plain } from './support/plain.mjs'

const logUtils = (name) => createLoader()('utils/logs.ts')[name]

function harness(api) {
  const notices = []
  const notify = {
    success: (detail) => notices.push({ severity: 'success', detail }),
    error: (error, fallback) => notices.push({ severity: 'error', error, fallback }),
  }
  return {
    notices,
    globals: { useNuxtApp: () => ({ $api: api }), useNotify: () => notify, useI18n: () => ({ t: (key) => key }) },
  }
}

const offline = () => {
  throw Error('offline')
}

test('config entries: failed load releases spinner and exposes retry state', async () => {
  const { globals } = harness({ get: async () => offline() })
  const config = createLoader({ globals })('composables/useConfigEntries.ts').useConfigEntries()
  await config.load()
  assert.equal(config.loading.value, false)
  assert.equal(config.failed.value, true)
})

test('config entries: schema-described keys are hidden from the advanced list', async () => {
  const api = {
    get: async (url) => ({ data: url === '/config' ? [{ key: 'known' }, { key: 'custom' }] : { fields: [{ key: 'known' }] } }),
  }
  const config = createLoader({ globals: harness(api).globals })('composables/useConfigEntries.ts').useConfigEntries()
  await config.load()
  assert.deepEqual(
    config.entries.value.map((entry) => entry.key),
    ['custom'],
  )
})

test('config entries: failed reload after a saved entry does not report a failed save', async () => {
  const { globals, notices } = harness({ post: async () => {}, get: async () => offline() })
  const config = createLoader({ globals })('composables/useConfigEntries.ts').useConfigEntries()
  const saved = await config.save({ key: 'qa', value: '1', type: 1, important: null }, true)
  assert.equal(saved, true)
  assert.equal(config.loading.value, false)
  assert.equal(config.failed.value, true)
  assert.deepEqual(
    notices.map((notice) => notice.severity),
    ['success'],
  )
})

test('config entries: failed save reports an error and keeps the form open', async () => {
  const { globals, notices } = harness({ patch: async () => offline() })
  const config = createLoader({ globals })('composables/useConfigEntries.ts').useConfigEntries()
  const saved = await config.save({ key: 'qa', value: '1', type: 1, important: null }, false)
  assert.equal(saved, false)
  assert.equal(config.saving.value, false)
  assert.deepEqual(
    notices.map((notice) => notice.severity),
    ['error'],
  )
})

test('config entries: failed deletion reports an error and releases loading state', async () => {
  const { globals, notices } = harness({ delete: async () => offline(), get: async () => ({ data: [] }) })
  const config = createLoader({ globals })('composables/useConfigEntries.ts').useConfigEntries()
  await config.remove('qa')
  assert.equal(config.loading.value, false)
  assert.deepEqual(
    notices.map((notice) => notice.severity),
    ['error'],
  )
})

test('api keys: failed loading releases spinner, keeps data and reports error', async () => {
  const { globals, notices } = harness({ get: async () => offline() })
  const keys = createLoader({ globals })('composables/useApiKeys.ts').useApiKeys()
  keys.keys.value = [{ secret: 'a' }]
  await assert.doesNotReject(keys.load())
  assert.equal(keys.loading.value, false)
  assert.equal(keys.keys.value.length, 1)
  assert.deepEqual(
    notices.map((notice) => notice.severity),
    ['error'],
  )
})

test('api keys: creation returns the one-time key and strips server-only fields', async () => {
  let sent
  const api = {
    post: async (url, payload) => {
      sent = payload
      return { data: { key: 'full-key' } }
    },
    get: async () => ({ data: [] }),
  }
  const { globals, notices } = harness(api)
  const keys = createLoader({ globals })('composables/useApiKeys.ts').useApiKeys()
  const key = await keys.create({ hint: null, comment: 'qa', perms: ['x'], allow: ['*'], servers: [] })
  assert.equal(key, 'full-key')
  assert.deepEqual(Object.keys(sent).sort(), ['allow', 'comment', 'perms', 'servers'])
  assert.equal(notices[0].severity, 'success')
})

test('api keys: a rejected key is reported and releases the saving flag', async () => {
  const forbidden = Object.assign(Error('Forbidden'), { response: { status: 403 } })
  const { globals, notices } = harness({
    post: async () => {
      throw forbidden
    },
  })
  const keys = createLoader({ globals })('composables/useApiKeys.ts').useApiKeys()
  assert.equal(await keys.create({ hint: null, comment: null, perms: [], allow: [], servers: [] }), null)
  assert.equal(keys.saving.value, false)
  assert.equal(notices.at(-1).error, forbidden)
})

test('api keys: update patches by secret and omits secret and hint from the body', async () => {
  let call
  const { globals } = harness({
    patch: async (url, payload) => {
      call = { url, payload }
    },
    get: async () => ({ data: [] }),
  })
  const keys = createLoader({ globals })('composables/useApiKeys.ts').useApiKeys()
  assert.equal(await keys.update({ secret: 's1', hint: 'ab', comment: 'c', perms: [], allow: [], servers: [] }), true)
  assert.equal(call.url, '/admin/api/s1')
  assert.equal('secret' in call.payload, false)
  assert.equal('hint' in call.payload, false)
})

test('webhooks: failed loading releases spinner and reports error', async () => {
  const { globals, notices } = harness({ get: async () => offline() })
  const webhooks = createLoader({ globals })('composables/useWebhooks.ts').useWebhooks()
  await assert.doesNotReject(webhooks.load())
  assert.equal(webhooks.loading.value, false)
  assert.deepEqual(
    notices.map((notice) => notice.severity),
    ['error'],
  )
})

test('webhooks: update sends the id in the url only', async () => {
  let call
  const { globals } = harness({
    patch: async (url, payload) => {
      call = { url, payload }
    },
    get: async () => ({ data: [] }),
  })
  const webhooks = createLoader({ globals })('composables/useWebhooks.ts').useWebhooks()
  await webhooks.save(
    { id: 7, name: 'n', type: 'manual', request: 'json', url: 'https://a.b', target: null, auto_publish: true, update_on_edit: true },
    false,
  )
  assert.equal(call.url, '/admin/webhooks/7')
  assert.equal('id' in call.payload, false)
})

test('audit log: filters and player become query parameters', () => {
  const logQuery = logUtils('logQuery')
  assert.deepEqual(plain(logQuery({ class: 'admin', action: null, status: 'failure' }, { uuid: 'u-1', username: 'a' })), {
    'filter[class]': '$eq:admin',
    'filter[status]': '$eq:failure',
    player: 'u-1',
  })
  assert.deepEqual(plain(logQuery({ class: null, action: null, status: null }, '  nick  ')), { player: 'nick' })
  assert.deepEqual(plain(logQuery({ class: null, action: null, status: null }, null)), {})
})

test('audit log: change rows flatten arrays, objects and empty values', () => {
  const changeRows = logUtils('changeRows')
  assert.deepEqual(plain(changeRows({ roles: [['a'], ['a', 'b']], meta: [null, { x: 1 }] })), [
    { field: 'roles', before: 'a', after: 'a, b' },
    { field: 'meta', before: '—', after: '{"x":1}' },
  ])
})

function auditLog(api, query = {}) {
  const { globals } = harness(api)
  const useLazyTable = createLoader({
    globals,
    overrides: { '~/helpers': { sortTransform: () => '' }, '~/constants/table': { DEFAULT_ROWS: 20 } },
  })('composables/useLazyTable.ts').useLazyTable
  return createLoader({
    globals: { ...globals, useRoute: () => ({ query }), useLazyTable },
    overrides: { '~/constants/logs': { LOG_PLAYER_SUGGESTIONS: 10 } },
  })('composables/useAuditLog.ts').useAuditLog()
}

test('audit log: the player from the link filters the first request', async () => {
  const requests = []
  const api = {
    get: async (url, options) => {
      requests.push({ url, params: options?.params })
      if (url === '/users') return { data: { data: [{ uuid: 'u-9', username: 'steve' }] } }
      if (url === '/admin/logs') return { data: { data: [], meta: { totalItems: 0 } } }
      return { data: [] }
    },
  }
  const log = auditLog(api, { player: 'u-9' })
  await log.init()
  const logsRequest = requests.find((request) => request.url === '/admin/logs')
  assert.equal(logsRequest.params.player, 'u-9')
  assert.equal(log.player.value.username, 'steve')
})

test('audit log: an unknown player in the link is kept as a raw filter', async () => {
  const api = {
    get: async (url) => {
      if (url === '/users') return { data: { data: [] } }
      if (url === '/admin/logs') return { data: { data: [], meta: { totalItems: 0 } } }
      return { data: [] }
    },
  }
  const log = auditLog(api, { player: 'ghost' })
  await log.init()
  assert.equal(log.player.value, 'ghost')
})

test('audit log: failed class and action lookups still load the table', async () => {
  const api = {
    get: async (url) => {
      if (url === '/admin/logs') return { data: { data: [{ id: 1 }], meta: { totalItems: 1 } } }
      return offline()
    },
  }
  const log = auditLog(api)
  await log.init()
  assert.equal(log.table.items.value.length, 1)
  assert.equal(log.table.loading.value, false)
})
