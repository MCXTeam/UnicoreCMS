import assert from 'node:assert/strict'
import { test } from 'node:test'
import { createLoader, vue } from './support/load.mjs'
import { plain } from './support/plain.mjs'

const offline = () => {
  throw Error('Network Error')
}

function harness(api, extra = {}) {
  const notices = []
  const notify = {
    success: (detail) => notices.push({ severity: 'success', detail }),
    warn: (detail) => notices.push({ severity: 'warn', detail }),
    error: (error, fallback) => notices.push({ severity: 'error', error, fallback }),
  }
  const confirms = []
  const globals = {
    useNuxtApp: () => ({ $api: api }),
    useNotify: () => notify,
    useI18n: () => ({ t: (key) => key }),
    useConfirmAction: () => ({ remove: (options) => confirms.push(options), ask: (options) => confirms.push(options) }),
    FormData,
    ...extra,
  }
  return { notices, confirms, globals }
}

const contentUtils = () => createLoader({ globals: { FormData } })('utils/content.ts')
const layoutUtils = () =>
  createLoader({
    packages: {
      'unicore-common/layout': { layoutText: (text, locale) => text?.[locale] || '' },
      'unicore-common/sanitize': { escapeHtml: (value) => String(value ?? '') },
    },
  })('utils/layout.ts')
const composable = (path, harnessed, packages = {}) =>
  createLoader({ globals: harnessed.globals, packages, autoImports: { useSaveAction: 'composables/useSaveAction.ts' } })(path)

test('save action: failure releases the flag and keeps the server error for the fallback key', async () => {
  const { globals, notices } = harness({})
  const { useSaveAction } = composable('composables/useSaveAction.ts', { globals })
  const action = useSaveAction()
  const failure = Error('Network Error')
  const done = await action.run(
    async () => {
      throw failure
    },
    { failure: 'admin.invalid_data' },
  )
  assert.equal(done, false)
  assert.equal(action.saving.value, false)
  assert.equal(notices.length, 1)
  assert.equal(notices[0].severity, 'error')
  assert.equal(notices[0].error, failure)
  assert.equal(notices[0].fallback, 'admin.invalid_data')
})

test('save action: a conflict shows the exact page path message instead of the server text', async () => {
  const { globals, notices } = harness({})
  const { useSaveAction } = composable('composables/useSaveAction.ts', { globals })
  const { pageConflictKey } = contentUtils()
  const action = useSaveAction()
  const conflict = Object.assign(Error('Conflict'), { response: { status: 409 } })
  await action.run(
    async () => {
      throw conflict
    },
    { failure: 'admin.invalid_data', exact: pageConflictKey },
  )
  assert.equal(notices.at(-1).error, null)
  assert.equal(notices.at(-1).fallback, 'admin.page_path_exists')
  assert.equal(action.saving.value, false)
})

test('save action: success reports once and keeps the flag released', async () => {
  const { globals, notices } = harness({})
  const { useSaveAction } = composable('composables/useSaveAction.ts', { globals })
  const action = useSaveAction()
  assert.equal(await action.run(async () => {}, { success: 'admin.page_created' }), true)
  assert.equal(action.saving.value, false)
  assert.deepEqual(plain(notices), [{ severity: 'success', detail: 'admin.page_created' }])
})

test('remote list: failed loading releases spinner, keeps data and reports error', async () => {
  const { globals, notices } = harness({ get: async () => offline() })
  const { useRemoteList } = composable('composables/useRemoteList.ts', { globals })
  const list = useRemoteList('/pages')
  list.items.value = [{ id: 1 }]
  await assert.doesNotReject(list.load())
  assert.equal(list.loading.value, false)
  assert.equal(list.loaded.value, false)
  assert.equal(list.items.value.length, 1)
  assert.deepEqual(plain(notices.map((notice) => notice.severity)), ['error'])
})

test('remote list: a successful load fills items and marks the list as loaded', async () => {
  const { globals } = harness({ get: async () => ({ data: [{ id: 1 }, { id: 2 }] }) })
  const { useRemoteList } = composable('composables/useRemoteList.ts', { globals })
  const list = useRemoteList('/admin/email')
  await list.load()
  assert.equal(list.items.value.length, 2)
  assert.equal(list.loaded.value, true)
  assert.equal(list.loading.value, false)
})

function localeMessages(api) {
  const harnessed = harness(api)
  const { useLocaleMessages } = composable('composables/useLocaleMessages.ts', harnessed)
  return { ...harnessed, state: useLocaleMessages() }
}

test('locales: failed refresh keeps existing data and reports one error', async () => {
  const { state, notices } = localeMessages({ get: async () => offline() })
  state.locales.value = [{ code: 'ru' }]
  state.keys.value = ['qa.key']
  await assert.doesNotReject(state.load())
  assert.equal(state.loading.value, false)
  assert.equal(notices.length, 1)
  assert.equal(state.locales.value.length, 1)
  assert.equal(state.keys.value.length, 1)
})

test('locales: responses cannot replace the selected language with stale data', async () => {
  const pending = new Map()
  const { state } = localeMessages({ get: (url) => new Promise((resolve) => pending.set(url, resolve)) })
  state.code.value = 'ru'
  const ru = state.loadMessages()
  state.code.value = 'en'
  const en = state.loadMessages()
  pending.get('/locales/en/messages')({ data: { hello: 'Hello' } })
  await en
  pending.get('/locales/ru/messages')({ data: { hello: 'Привет' } })
  await ru
  assert.equal(state.messages.value.hello, 'Hello')
  assert.equal(state.loadedCode.value, 'en')
  assert.equal(state.loading.value, false)
})

test('locales: the default language is chosen when the current one disappeared', async () => {
  const api = {
    get: async (url) => {
      if (url === '/locales/all')
        return {
          data: [
            { code: 'en', is_default: false },
            { code: 'ru', is_default: true },
          ],
        }
      if (url === '/locales/keys') return { data: ['a'] }
      return { data: { a: 'A' } }
    },
  }
  const { state } = localeMessages(api)
  state.code.value = 'de'
  await state.load()
  assert.equal(state.code.value, 'ru')
  assert.equal(state.loadedCode.value, 'ru')
  assert.equal(state.ready.value, true)
})

test('locales: failed key deletion reports failure even when the refresh succeeds', async () => {
  const api = {
    delete: async () => {
      throw { response: { status: 409 } }
    },
    get: async (url) => ({ data: url === '/locales/all' ? [{ code: 'ru', is_default: true }] : url === '/locales/keys' ? [] : {} }),
  }
  const { state, notices, confirms } = localeMessages(api)
  state.removeKey('qa.key')
  assert.equal(confirms.length, 1)
  await confirms[0].accept()
  assert.equal(notices.length, 1)
  assert.equal(notices[0].severity, 'error')
  assert.equal(state.loading.value, false)
})

test('locales: saving sends only changed values and reloads on success', async () => {
  const calls = []
  const api = {
    patch: async (url, body) => {
      calls.push({ url, body })
    },
    get: async (url) => ({
      data: url === '/locales/all' ? [{ code: 'ru', is_default: true }] : url === '/locales/keys' ? ['a', 'b'] : { a: 'A', b: 'B' },
    }),
  }
  const { state, notices } = localeMessages(api)
  await state.load()
  state.setMessage('a', '')
  state.setMessage('b', 'B')
  assert.equal(state.changed.value, 1)
  await state.save()
  assert.deepEqual(plain(calls), [{ url: '/locales/ru/messages', body: { messages: { a: '' } } }])
  assert.equal(notices[0].severity, 'success')
  assert.equal(state.saving.value, false)
})

test('locales: a failed save reports an error and unlocks the form', async () => {
  const api = {
    patch: async () => offline(),
    get: async (url) => ({
      data: url === '/locales/all' ? [{ code: 'ru', is_default: true }] : url === '/locales/keys' ? ['a'] : { a: 'A' },
    }),
  }
  const { state, notices } = localeMessages(api)
  await state.load()
  state.setMessage('a', 'changed')
  await state.save()
  assert.equal(notices.at(-1).severity, 'error')
  assert.equal(notices.at(-1).fallback, 'admin.translations_save_failed')
  assert.equal(state.saving.value, false)
  assert.equal(state.changed.value, 1)
})

test('locales: adding an existing key warns and never calls the server', async () => {
  let called = 0
  const api = {
    patch: async () => {
      called++
    },
    get: async (url) => ({ data: url === '/locales/all' ? [{ code: 'ru', is_default: true }] : url === '/locales/keys' ? ['a.b'] : {} }),
  }
  const { state, notices } = localeMessages(api)
  await state.load()
  assert.equal(await state.addKey('a.b', 'x'), false)
  assert.equal(called, 0)
  assert.equal(notices.at(-1).severity, 'warn')
})

test('translation count includes cleared values and drops reverted drafts', () => {
  const { countChanged, changedMessages } = createLoader()('utils/locales.ts')
  const keys = ['a', 'b', 'c']
  const original = { a: 'A', b: 'B' }
  const messages = { a: '', b: 'new', c: '' }
  assert.equal(countChanged(keys, messages, original), 2)
  assert.deepEqual(plain(changedMessages(keys, messages, original)), { a: '', b: 'new' })
  messages.b = 'B'
  assert.equal(countChanged(keys, messages, original), 1)
  messages.a = 'A'
  assert.equal(countChanged(keys, messages, original), 0)
})

test('news form data carries the hidden flag and only the filled optional fields', () => {
  const { newsFormData, blankNews } = contentUtils()
  const file = new File(['x'], 'cover.png')
  const form = newsFormData({ ...blankNews(), title: 'T', description: '<p>D</p>', hidden: true, custom_css: '.a{}' }, [3, 4], file)
  assert.equal(form.get('title'), 'T')
  assert.equal(form.get('hidden'), 'true')
  assert.equal(form.get('full_size'), 'false')
  assert.equal(form.get('custom_css'), '.a{}')
  assert.equal(form.has('custom_js'), false)
  assert.equal(form.has('short_description'), false)
  assert.equal(form.get('webhooks'), '3,4')
  assert.equal(form.get('file').name, 'cover.png')
})

test('news and page update payloads drop server-owned fields', () => {
  const { newsUpdatePayload, pageUpdatePayload, blankNews, blankPage } = contentUtils()
  const news = newsUpdatePayload({ ...blankNews(), id: 5, image: 'a.png', title: 'T' })
  assert.equal('id' in news, false)
  assert.equal('image' in news, false)
  assert.equal(news.title, 'T')
  const page = pageUpdatePayload({ ...blankPage(), id: 7, path: 'rules' })
  assert.equal('id' in page, false)
  assert.equal(page.path, 'rules')
})

test('opening a record keeps only the keys the server returned', () => {
  const { blankPage } = contentUtils()
  const { pickReturned } = createLoader()('utils/entity.ts')
  const picked = pickReturned(blankPage(), { id: 3, title: 'T', path: 'p', unknown: 1 })
  assert.deepEqual(plain(Object.keys(picked).sort()), ['id', 'path', 'title'])
})

test('full size template is inserted only into empty content', () => {
  const { fullSizeContent } = contentUtils()
  assert.match(fullSizeContent('   ', 'H', 'T'), /<h2>H<\/h2>/)
  assert.equal(fullSizeContent('<p>x</p>', 'H', 'T'), null)
  assert.match(fullSizeContent(null, 'H', 'T'), /<p>T<\/p>/)
})

test('full size toggle fills empty content, switches to html and ignores disabling', () => {
  const harnessed = harness({})
  const { useFullSizeContent } = composable('composables/useFullSizeContent.ts', harnessed)
  const draft = vue.ref({ full_size: false, description: '' })
  const mode = vue.ref('visual')
  const toggle = useFullSizeContent(draft, 'description', mode)
  toggle(true)
  assert.equal(draft.value.full_size, true)
  assert.match(draft.value.description, /description-html/)
  assert.equal(mode.value, 'html')
  mode.value = 'visual'
  toggle(false)
  assert.equal(draft.value.full_size, false)
  assert.equal(mode.value, 'visual')
  draft.value.description = '<p>kept</p>'
  toggle(true)
  assert.equal(draft.value.description, '<p>kept</p>')
  assert.equal(mode.value, 'visual')
})

test('conflict keys: only a 409 is reported as a duplicate', () => {
  const { pageConflictKey, localeConflictKey, deliveryStatusOf } = contentUtils()
  const conflict = { response: { status: 409 } }
  assert.equal(pageConflictKey(conflict), 'admin.page_path_exists')
  assert.equal(pageConflictKey({ response: { status: 400 } }), null)
  assert.equal(pageConflictKey(Error('Network Error')), null)
  assert.equal(localeConflictKey(conflict), 'admin.locale_code_exists')
  assert.equal(localeConflictKey(null), null)
  assert.equal(deliveryStatusOf('sent'), 'sent')
  assert.equal(deliveryStatusOf('failed'), 'failed')
  assert.equal(deliveryStatusOf('queued'), 'pending')
})

const blockRows = () => [
  { id: 'r1', blocks: [{ id: 'a' }, { id: 'b' }, { id: 'c' }] },
  { id: 'r2', blocks: [{ id: 'd' }] },
]
const ids = (row) => row.blocks.map((block) => block.id).join('')

test('layout: a dragged block lands before the drop index inside the same row', () => {
  const { relocateBlock } = layoutUtils()
  const rows = blockRows()
  assert.equal(relocateBlock(rows, { row: 'r1', index: 0, id: 'a' }, { row: 'r1', index: 2 }), true)
  assert.equal(ids(rows[0]), 'bac')
  assert.equal(relocateBlock(rows, { row: 'r1', index: 2, id: 'c' }, { row: 'r1', index: 0 }), true)
  assert.equal(ids(rows[0]), 'cba')
})

test('layout: dropping a block where it already is changes nothing', () => {
  const { relocateBlock } = layoutUtils()
  const rows = blockRows()
  assert.equal(relocateBlock(rows, { row: 'r1', index: 1, id: 'b' }, { row: 'r1', index: 1 }), false)
  assert.equal(relocateBlock(rows, { row: 'r1', index: 1, id: 'b' }, { row: 'r1', index: 2 }), false)
  assert.equal(ids(rows[0]), 'abc')
})

test('layout: blocks move between rows and unknown rows are ignored', () => {
  const { relocateBlock } = layoutUtils()
  const rows = blockRows()
  assert.equal(relocateBlock(rows, { row: 'r1', index: 1, id: 'b' }, { row: 'r2', index: 1 }), true)
  assert.equal(ids(rows[0]), 'ac')
  assert.equal(ids(rows[1]), 'db')
  assert.equal(relocateBlock(rows, { row: 'r1', index: 0, id: 'a' }, { row: 'gone', index: 0 }), false)
  assert.equal(ids(rows[0]), 'ac')
})

test('layout: swapping stays inside the list bounds', () => {
  const { swapItems } = layoutUtils()
  const list = [1, 2, 3]
  swapItems(list, 0, -1)
  swapItems(list, 2, 3)
  assert.deepEqual(plain(list), [1, 2, 3])
  swapItems(list, 0, 1)
  assert.deepEqual(plain(list), [2, 1, 3])
})

test('layout: links with a scheme become external and the rest stay internal', () => {
  const { linkTarget } = layoutUtils()
  assert.deepEqual(plain(linkTarget('https://example.com/a')), { href: 'https://example.com/a', to: '' })
  assert.deepEqual(plain(linkTarget('/store')), { to: '/store', href: '' })
})

test('layout: html mode is generated from rows, component blocks stay placeholders', () => {
  const { layoutToHtml } = layoutUtils()
  const definition = {
    mode: 'builder',
    html: '',
    rows: [
      { id: '1', align: 'center', blocks: [{ id: 'a', type: 'text', text: { ru: 'Привет' } }] },
      {
        id: '2',
        blocks: [
          { id: 'b', type: 'logo' },
          { id: 'c', type: 'login' },
        ],
      },
      { id: '3', blocks: [{ id: 'd', type: 'spacer' }] },
    ],
  }
  assert.equal(
    layoutToHtml(definition, 'ru'),
    '<div class="layout-row layout-row--center">\n  <div>Привет</div>\n</div>\n  {{logo}}\n  {{login}}',
  )
})

test('layout editor: a failed load keeps the defaults, reports an error and blocks saving', async () => {
  const harnessed = harness(
    { get: async () => offline(), patch: async () => {} },
    {
      useLocales: () => vue.ref([]),
      useDefaultLocale: () => vue.ref('ru'),
      useMessages: () => vue.ref({}),
      useAccess: () => ({ canUpdate: vue.ref(true) }),
    },
  )
  const defaults = { header: { mode: 'builder', rows: [], html: '' }, footer: { mode: 'builder', rows: [], html: '' } }
  const { useLayoutEditor } = composable('composables/useLayoutEditor.ts', harnessed, {
    'unicore-common/layout-presets': { DEFAULT_LAYOUT: defaults, layoutPresets: () => [] },
  })
  const editor = useLayoutEditor()
  await assert.doesNotReject(editor.load())
  assert.equal(editor.loaded.value, false)
  assert.equal(editor.editable.value, false)
  assert.equal(harnessed.notices.length, 1)
  assert.equal(editor.current.value.rows.length, 0)
})

test('layout editor: blocks are added, selected and removed together with their selection', async () => {
  const harnessed = harness(
    { get: async () => ({ data: null }) },
    {
      useLocales: () => vue.ref([]),
      useDefaultLocale: () => vue.ref('ru'),
      useMessages: () => vue.ref({}),
      useAccess: () => ({ canUpdate: vue.ref(true) }),
    },
  )
  const defaults = { header: { mode: 'builder', rows: [], html: '' }, footer: { mode: 'builder', rows: [], html: '' } }
  const { useLayoutEditor } = composable('composables/useLayoutEditor.ts', harnessed, {
    'unicore-common/layout-presets': { DEFAULT_LAYOUT: defaults, layoutPresets: () => [] },
  })
  const editor = useLayoutEditor()
  await editor.load()
  editor.addRow()
  const row = editor.current.value.rows[0]
  editor.addBlock(row, 'text')
  assert.equal(row.blocks.length, 1)
  assert.equal(editor.selected.value.type, 'text')
  editor.addBlock(row, null)
  assert.equal(row.blocks.length, 1)
  editor.removeBlock(row, 0)
  assert.equal(editor.selected.value, null)
  editor.addBlock(row, 'html')
  editor.place.value = 'footer'
  await vue.nextTick()
  assert.equal(editor.selected.value, null)
})
