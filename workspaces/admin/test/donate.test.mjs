import assert from 'node:assert/strict'
import { test } from 'node:test'
import { createLoader } from './support/load.mjs'
import { plain } from './support/plain.mjs'

const reactive = {
  ref: (value) => ({ value }),
  computed: (getter) => ({
    get value() {
      return getter()
    },
  }),
}

const load = createLoader()
const entity = load('utils/entity.ts')
const utils = load('utils/donate.ts')

function listFactory(api, notices) {
  const { useDonateList } = createLoader({
    globals: {
      ...reactive,
      useNuxtApp: () => ({ $api: api }),
      useNotify: () => ({ error: (error) => notices.push({ severity: 'error', error }) }),
    },
  })('composables/useDonateList.ts')
  return useDonateList
}

function respond(routes) {
  const calls = []
  return {
    calls,
    get: async (url, config) => {
      calls.push({ method: 'get', url, config })
      if (!(url in routes)) throw Error('Network Error')
      return { data: routes[url] }
    },
    post: async (url, body) => {
      calls.push({ method: 'post', url, body })
      return { data: { id: 7 } }
    },
  }
}

test('donate list: failed loading releases spinner and reports error', async () => {
  const notices = []
  const api = respond({})
  const useDonateList = listFactory(api, notices)
  const list = useDonateList({ url: '/donates/groups', lookups: { servers: '/servers' } })
  await assert.doesNotReject(list.load())
  assert.ok(api.calls.length > 0)
  assert.equal(list.loading.value, false)
  assert.equal(list.loaded.value, false)
  assert.equal(notices.at(-1)?.severity, 'error')
})

test('donate list: a failing lookup fails the whole load', async () => {
  const notices = []
  const api = respond({ '/donates/groups': [{ id: 1, name: 'Vip' }] })
  const list = listFactory(api, notices)({ url: '/donates/groups', lookups: { servers: '/servers' } })
  await list.load()
  assert.deepEqual(plain(list.items.value), [])
  assert.equal(list.loading.value, false)
  assert.equal(notices.length, 1)
})

test('donate list: an optional lookup that fails falls back to an empty list and is requested silently', async () => {
  const notices = []
  const api = respond({ '/donates/groups': [{ id: 1, name: 'Vip' }], '/servers': [{ id: 'a' }] })
  const list = listFactory(
    api,
    notices,
  )({
    url: '/donates/groups',
    lookups: { servers: '/servers', roles: { url: '/admin/roles', optional: true } },
  })
  await list.load()
  assert.equal(list.items.value.length, 1)
  assert.deepEqual(plain(list.lookups.servers.value), [{ id: 'a' }])
  assert.deepEqual(plain(list.lookups.roles.value), [])
  assert.equal(list.loaded.value, true)
  assert.equal(notices.length, 0)
  assert.deepEqual(plain(api.calls.find((call) => call.url === '/admin/roles').config), { silent: true })
})

test('donate list: an older response cannot replace the newest one', async () => {
  const pending = []
  const api = { get: () => new Promise((resolve) => pending.push(resolve)) }
  const list = listFactory(api, [])({ url: '/donates/periods' })
  const first = list.load()
  const second = list.load()
  pending[1]({ data: [{ id: 2, name: 'new' }] })
  await second
  pending[0]({ data: [{ id: 1, name: 'old' }] })
  await first
  assert.equal(list.items.value[0].id, 2)
  assert.equal(list.loading.value, false)
})

test('donate list: search matches name and exact id, and blocks reordering', async () => {
  const api = respond({
    '/donates/kits': [
      { id: 1, name: 'VIP' },
      { id: 12, name: 'Elite' },
      { id: 3, name: null },
    ],
  })
  const list = listFactory(api, [])({ url: '/donates/kits' })
  await list.load()
  assert.equal(list.rows.value.length, 3)
  assert.equal(list.searching.value, false)
  list.search.value = ' vi '
  assert.deepEqual(
    list.rows.value.map((row) => row.id),
    [1],
  )
  assert.equal(list.searching.value, true)
  list.search.value = '12'
  assert.deepEqual(
    list.rows.value.map((row) => row.id),
    [12],
  )
})

test('donate list: reorder posts priorities and reloads, failure is reported and spinner released', async () => {
  const notices = []
  const api = respond({ '/donates/groups': [{ id: 5, name: 'a' }] })
  const list = listFactory(api, notices)({ url: '/donates/groups' })
  await list.reorder([{ id: 9 }, { id: 5 }])
  const sort = api.calls.find((call) => call.method === 'post')
  assert.equal(sort.url, '/donates/groups/sort')
  assert.deepEqual(plain(sort.body), {
    items: [
      { id: 9, priority: 0 },
      { id: 5, priority: 1 },
    ],
  })
  assert.equal(api.calls.at(-1).method, 'get')
  assert.equal(list.loading.value, false)

  api.post = async () => {
    throw Error('Network Error')
  }
  await list.reorder([{ id: 5 }])
  assert.equal(notices.at(-1)?.severity, 'error')
  assert.equal(list.loading.value, false)
})

function editorFactory(api, notices, extras = {}) {
  const translations = {
    attached: null,
    loadedFor: undefined,
    savedFor: undefined,
    attach(target) {
      this.attached = target
    },
    async load(id) {
      this.loadedFor = id
    },
    async save(id) {
      this.savedFor = id
      if (extras.failTranslations) throw Error('translations')
    },
  }
  const saving = { value: false }
  const { useDonateEditor } = createLoader({
    globals: {
      ...reactive,
      useNuxtApp: () => ({ $api: api }),
      useNotify: () => ({ error: (error) => notices.push({ severity: 'error', error }) }),
      useContentTranslations: () => translations,
      useServerScope: (permission) => ({ value: extras.scopes?.[permission] ?? null }),
      useSaveAction: () => ({
        saving,
        run: async (task, options) => {
          saving.value = true
          try {
            await task()
            notices.push({ severity: 'success', key: options.success })
            return true
          } catch (error) {
            notices.push({ severity: 'error', error, key: options.failure })
            return false
          } finally {
            saving.value = false
          }
        },
      }),
    },
  })('composables/useDonateEditor.ts')
  return { useDonateEditor, translations, saving }
}

const blank = () => ({ id: null, name: null, servers: [] })
const baseOptions = (saved) => ({
  url: '/donates/groups',
  translationEntity: 'donate_group',
  blank,
  hydrate: (source) => ({ ...blank(), ...source }),
  payload: (form) => ({ name: form.name }),
  messages: { created: 'created', updated: 'updated' },
  onSaved: () => saved.push(true),
})

test('donate editor: opening an existing row loads detail and translations', async () => {
  const api = respond({ '/donates/groups/4': { id: 4, name: 'Vip' } })
  const { useDonateEditor, translations } = editorFactory(api, [])
  const editor = useDonateEditor(baseOptions([]))
  await editor.open({ id: 4 })
  assert.equal(editor.form.value.name, 'Vip')
  assert.equal(translations.loadedFor, 4)
  assert.equal(editor.visible.value, true)
  assert.equal(editor.updating.value, true)
  assert.equal(editor.opening.value, false)
})

test('donate editor: a failed detail request keeps the dialog closed and reports the error', async () => {
  const notices = []
  const { useDonateEditor } = editorFactory(respond({}), notices)
  const editor = useDonateEditor(baseOptions([]))
  await editor.open({ id: 4 })
  assert.equal(editor.visible.value, false)
  assert.equal(editor.opening.value, false)
  assert.equal(notices.at(-1)?.severity, 'error')
})

test('donate editor: rows without detail request hydrate from the row itself', async () => {
  const api = respond({})
  const { useDonateEditor } = editorFactory(api, [])
  const editor = useDonateEditor({ ...baseOptions([]), fetchDetail: false })
  await editor.open({ id: 2, name: 'Kit' })
  assert.equal(api.calls.length, 0)
  assert.equal(editor.form.value.name, 'Kit')
})

test('donate editor: creating posts once, stores the id for translations and notifies', async () => {
  const saved = []
  const notices = []
  const api = respond({})
  const { useDonateEditor, translations } = editorFactory(api, notices)
  const editor = useDonateEditor(baseOptions(saved))
  await editor.open(null)
  editor.form.value.name = 'qa'
  assert.equal(await editor.save(), true)
  assert.deepEqual(plain(api.calls.find((call) => call.method === 'post')), {
    method: 'post',
    url: '/donates/groups',
    body: { name: 'qa' },
  })
  assert.equal(translations.savedFor, 7)
  assert.equal(editor.visible.value, false)
  assert.deepEqual(plain(saved), [true])
  assert.equal(notices.at(-1).key, 'created')
})

test('donate editor: failed save keeps the dialog open, releases saving and does not emit saved', async () => {
  const saved = []
  const notices = []
  const { useDonateEditor, saving } = editorFactory(respond({}), notices, { failTranslations: true })
  const editor = useDonateEditor(baseOptions(saved))
  await editor.open(null)
  editor.visible.value = true
  assert.equal(await editor.save(), false)
  assert.equal(editor.visible.value, true)
  assert.equal(saving.value, false)
  assert.deepEqual(plain(saved), [])
  assert.equal(notices.at(-1).key, 'admin.invalid_data')
})

test('donate editor: server choices respect the scope but keep servers already attached', async () => {
  const servers = [{ id: 'a' }, { id: 'b' }, { id: 'c' }]
  const { useDonateEditor } = editorFactory(respond({ '/donates/groups/1': { id: 1, servers: [{ id: 'c' }] } }), [], {
    scopes: { 'create.perm': ['a'], 'update.perm': ['b'] },
  })
  const editor = useDonateEditor({
    ...baseOptions([]),
    serverScope: { create: 'create.perm', update: 'update.perm', attached: (form) => form.servers.map((server) => server.id) },
  })
  await editor.open(null)
  assert.deepEqual(
    editor.serverChoices(servers).map((server) => server.id),
    ['a'],
  )
  await editor.open({ id: 1 })
  assert.deepEqual(
    editor.serverChoices(servers).map((server) => server.id),
    ['b', 'c'],
  )
})

test('donate utils: payloads send ids, drop the id and number the features', () => {
  const group = {
    id: 3,
    name: 'g',
    features: [{ title: 'a' }, { title: 'b' }],
    kits: [{ id: 1 }],
    periods: [{ id: 2 }],
    servers: [{ id: 'x' }],
  }
  assert.deepEqual(plain(utils.groupPayload(group)), {
    name: 'g',
    features: [
      { title: 'a', priority: 0 },
      { title: 'b', priority: 1 },
    ],
    kits: [1],
    periods: [2],
    servers: ['x'],
  })
  assert.deepEqual(plain(utils.permissionPayload({ id: 1, type: 'web', kits: [], periods: [{ id: 4 }], servers: [] })), {
    type: 'web',
    kits: [],
    periods: [4],
    servers: [],
  })
  assert.deepEqual(plain(utils.donateKitPayload({ id: 1, name: 'k', description: null, servers: [{ server: {} }] })), {
    name: 'k',
    description: null,
  })
  assert.deepEqual(plain(utils.periodPayload({ id: 1, name: 'p', expire: 0, multiplier: 2, extra: true })), {
    name: 'p',
    expire: 0,
    multiplier: 2,
  })
})

test('donate utils: known fields are picked, missing ones keep blank defaults', () => {
  assert.deepEqual(plain(entity.pickKnown({ id: null, name: null, giftable: true }, { id: 1, giftable: undefined, foreign: 1 })), {
    id: 1,
    name: null,
    giftable: true,
  })
})

test('donate utils: selected items resolve to option objects and unknown ones are kept', () => {
  const options = [
    { id: 'a', name: 'A' },
    { id: 'b', name: 'B' },
  ]
  const resolved = entity.matchMany(options, [{ id: 'b' }, { id: 'z' }])
  assert.equal(resolved[0], options[1])
  assert.deepEqual(plain(resolved[1]), { id: 'z' })
  assert.deepEqual(plain(entity.matchMany(options, null)), [])
})
