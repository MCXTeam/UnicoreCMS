import assert from 'node:assert/strict'
import { test } from 'node:test'
import { createLoader } from './support/load.mjs'
import { plain } from './support/plain.mjs'

const isolated = (path) => createLoader()(`${path}.ts`)

function composable(path, overrides = {}) {
  const notices = []
  const calls = []
  const watchers = []
  const globals = {
    reactive: (value) => value,
    watch: (...args) => watchers.push(args),
    onMounted: () => {},
    onBeforeUnmount: () => {},
    useI18n: () => ({ t: (key) => overrides.messages?.[key] ?? key }),
    useNotify: () => ({
      success: (detail, summary) => notices.push({ severity: 'success', detail, summary }),
      warn: (detail, summary) => notices.push({ severity: 'warn', detail, summary }),
      error: (error, key) => notices.push({ severity: 'error', error, key }),
    }),
    useConfirmAction: () => ({ remove: (options) => calls.push({ confirm: options }), ask: (options) => calls.push({ confirm: options }) }),
    useNuxtApp: () => ({ $api: overrides.api }),
    useExtensionInstallReport: () => ({ installed: () => {}, failed: () => {} }),
    clearTimeout,
    setTimeout,
    AbortController,
    ...overrides.globals,
  }
  const packages = {
    'primevue/usetoast': { useToast: () => ({ add: (notice) => notices.push(notice) }) },
    axios: { isAxiosError: (value) => Boolean(value?.isAxiosError) },
  }
  const load = createLoader({
    globals,
    packages,
    autoImports: { useRemoteList: 'composables/useRemoteList.ts', useSaveAction: 'composables/useSaveAction.ts' },
  })
  return { module: load(`${path}.ts`), notices, calls, watchers }
}


const networkError = () => {
  throw Error('Network Error')
}

test('localizedText falls back through the requested locale, ru, en and the first value', () => {
  const { localizedText } = isolated('utils/extensions')
  assert.equal(localizedText(null, 'ru'), '')
  assert.equal(localizedText('Plain', 'en'), 'Plain')
  assert.equal(localizedText({ ru: 'Привет', en: 'Hello' }, 'en'), 'Hello')
  assert.equal(localizedText({ ru: 'Привет' }, 'en'), 'Привет')
  assert.equal(localizedText({ de: 'Hallo' }, 'en'), 'Hallo')
})

test('filterExtensions matches ids and localized names ignoring case and spaces around the query', () => {
  const { filterExtensions } = isolated('utils/extensions')
  const items = [
    { id: 'forum', name: { ru: 'Форум' } },
    { id: 'team', name: 'Team page' },
  ]
  assert.equal(filterExtensions(items, '  ', 'ru'), items)
  assert.deepEqual(plain(filterExtensions(items, 'FOR', 'ru').map((item) => item.id)), ['forum'])
  assert.deepEqual(plain(filterExtensions(items, 'форум', 'ru').map((item) => item.id)), ['forum'])
  assert.deepEqual(plain(filterExtensions(items, 'page', 'ru').map((item) => item.id)), ['team'])
  assert.deepEqual(plain(filterExtensions(items, 'nothing', 'ru')), [])
})

test('install summary names the finished action and the steps that still need doing', () => {
  const { installNextSteps, installSummaryKey } = isolated('utils/extensions')
  const t = (key, params) => (params ? `${key}:${params.steps}` : key)
  assert.equal(
    installNextSteps({ steps: { enable: true, restart: true } }, t),
    'admin.extension_steps:admin.extension_step_enable, admin.extension_step_restart',
  )
  assert.equal(installNextSteps({ steps: {} }, t), '')
  assert.equal(installNextSteps({}, t), '')
  assert.equal(installSummaryKey({ kind: 'module' }), 'admin.extension_installed_module')
  assert.equal(installSummaryKey({ kind: 'theme', previousVersion: '1.0.0' }), 'admin.extension_updated_theme')
})

test('catalog status keeps the label but turns incompatible entries into errors', () => {
  const { catalogStatusMeta, catalogEntryKey } = isolated('utils/extensions')
  assert.deepEqual(
    { ...catalogStatusMeta({ status: 'update', compatible: true }) },
    { tone: 'active', label: 'admin.catalog_status_update', icon: 'pi pi-arrow-circle-up' },
  )
  assert.deepEqual({ ...catalogStatusMeta({ status: 'new', compatible: false }) }, { tone: 'error', label: 'admin.catalog_status_new' })
  assert.equal(catalogEntryKey({ id: 'forum', source: { id: 's1' } }), 's1:forum')
})

test('module parts list only the parts the module ships', () => {
  const { modulePartsOf } = isolated('utils/extensions')
  assert.deepEqual(plain(modulePartsOf({ hasServer: true, hasClient: false, hasAdmin: true })), ['server', 'admin'])
  assert.deepEqual(plain(modulePartsOf({ hasServer: false, hasClient: false, hasAdmin: false })), [])
})

test('source payload sends the token only when it was typed', () => {
  const { blankSource, sourcePayload } = isolated('utils/extensions')
  const form = { ...blankSource('module'), name: 'Mirror', location: 'https://example.org/catalog.json', type: 'url' }
  assert.equal('token' in sourcePayload(form, 'module'), false)
  assert.equal(sourcePayload({ ...form, token: 'secret' }, 'module').token, 'secret')
  assert.equal(sourcePayload(form, 'theme').kind, 'theme')
})

test('update helpers recognise editable and outstanding operations and binary results', () => {
  const utils = isolated('utils/updates')
  assert.equal(utils.isEditableOperation({ state: 'ready' }), true)
  assert.equal(utils.isEditableOperation({ state: 'migrating' }), false)
  assert.equal(utils.isEditableOperation(null), false)
  assert.equal(utils.hasOutstandingOperation({ state: 'ready' }), true)
  assert.equal(utils.hasOutstandingOperation({ state: 'completed' }), false)
  assert.equal(utils.hasOutstandingOperation(null), false)
  assert.equal(utils.isSetupPending({ state: 'connecting' }), true)
  assert.equal(utils.isSetupPending({ state: 'ready' }), false)
  assert.equal(utils.isSetupPending(null), false)
  assert.equal(utils.fileContentText(null), '∅')
  assert.equal(utils.fileContentText({ binary: true, bytes: 12 }), '[12 bytes]')
  assert.equal(utils.fileContentText('text'), 'text')
  assert.equal(utils.isBinaryResult({ result: { binary: true, bytes: 1 } }), true)
  assert.equal(utils.isBinaryResult({ result: 'x' }), false)
  assert.equal(utils.isBinaryResult(null), false)
  assert.equal(utils.updateStateTone('completed'), 'done')
  assert.equal(utils.updateStateTone('unknown'), 'off')
})

test('license helpers keep only licensing messages and map unknown reasons to the generic one', () => {
  const utils = isolated('utils/licenses')
  assert.equal(
    utils.licenseErrorKey({ response: { data: { message: 'licensing.error.license_denied' } } }),
    'licensing.error.license_denied',
  )
  assert.equal(utils.licenseErrorKey({ response: { data: { message: 'Forbidden' } } }), 'licensing.error.operation_failed')
  assert.equal(utils.licenseErrorKey(new Error('Network Error')), 'licensing.error.operation_failed')
  assert.equal(utils.licenseReasonKey('revoked'), 'licensing.reason.revoked')
  assert.equal(utils.licenseReasonKey('strange'), 'licensing.reason.operation_failed')
  assert.equal(utils.licenseReasonKey(null), 'licensing.reason.operation_failed')
  const form = { kind: 'module', id: 'forum', productId: 'p', releaseId: 'r' }
  assert.equal(utils.activationBody(form, 'license', 'KEY').licenseKey, 'KEY')
  assert.equal(utils.activationBody(form, 'transfer', 'CODE').transferCode, 'CODE')
  assert.equal(utils.activationBody(form, 'transfer', 'CODE').licenseKey, undefined)
})

test('modules: failed refresh keeps existing data, stops loading and reports the error', async () => {
  const { module, notices } = composable('composables/useExtensions', { api: { get: async () => networkError() } })
  const state = module.useModules()
  state.modules.value = [{ id: 'demo' }]
  await assert.doesNotReject(state.load())
  assert.equal(state.loading.value, false)
  assert.equal(state.loaded.value, false)
  assert.equal(state.modules.value.length, 1)
  assert.equal(notices.length, 1)
  assert.equal(notices[0].severity, 'error')
})

test('modules: switching a module reports the restart hint and reloads the list', async () => {
  const requests = []
  const api = {
    patch: async (url, body) => {
      requests.push(['patch', url, body])
      return { data: { rebuildRequired: true } }
    },
    get: async (url) => {
      requests.push(['get', url])
      return { data: [{ id: 'demo' }] }
    },
  }
  const { module, notices } = composable('composables/useExtensions', { api })
  const state = module.useModules()
  await state.setEnabled({ id: 'demo' }, false)
  assert.deepEqual(plain(requests), [
    ['patch', '/admin/modules/demo', { enabled: false }],
    ['get', '/admin/modules'],
  ])
  assert.equal(notices[0].severity, 'warn')
  assert.equal(notices[0].summary, 'admin.module_disabled')
  assert.equal(notices[0].detail, 'admin.module_restart_rebuild')
  assert.equal(state.saving.value, false)
  assert.equal(state.modules.value.length, 1)
})

test('modules: a failed switch reports the error, clears the saving flag and does not reload', async () => {
  let reloaded = false
  const api = {
    patch: async () => networkError(),
    get: async () => {
      reloaded = true
      return { data: [] }
    },
  }
  const { module, notices } = composable('composables/useExtensions', { api })
  const state = module.useModules()
  await assert.doesNotReject(state.setEnabled({ id: 'demo' }, true))
  assert.equal(state.saving.value, false)
  assert.equal(reloaded, false)
  assert.equal(notices.at(-1).severity, 'error')
})

test('themes: failed refresh keeps themes and locks, stops loading and reports the error', async () => {
  const { module, notices } = composable('composables/useExtensions', { api: { get: async () => networkError() } })
  const state = module.useThemes()
  state.themes.value = [{ id: 'aurora' }]
  state.locked.value = { client: true, admin: true }
  await assert.doesNotReject(state.load())
  assert.equal(state.loading.value, false)
  assert.equal(state.themes.value.length, 1)
  assert.equal(state.locked.value.client, true)
  assert.equal(notices.length, 1)
})

test('themes: activating a theme names the rebuild that is needed for its side', async () => {
  const api = { put: async () => ({ data: {} }), get: async () => ({ data: { themes: [], locked: { client: false, admin: false } } }) }
  const { module, notices } = composable('composables/useExtensions', { api })
  const state = module.useThemes()
  await state.setActive('aurora', 'admin')
  assert.equal(notices[0].summary, 'admin.theme_activated')
  assert.equal(notices[0].detail, 'admin.theme_rebuild_admin')
  await state.setActive(null, 'client')
  assert.equal(notices[1].summary, 'admin.theme_deactivated')
  assert.equal(notices[1].detail, 'admin.theme_rebuild')
})

test('removal: confirmed removal deletes the extension and always reloads, even after a failure', async () => {
  let fail = false
  const deleted = []
  const api = {
    delete: async (url) => {
      deleted.push(url)
      if (fail) networkError()
    },
  }
  let reloads = 0
  const { module, notices, calls } = composable('composables/useExtensions', { api })
  const removal = module.useExtensionRemoval('theme', async () => void reloads++)
  removal.remove({ id: 'aurora' })
  assert.equal(calls[0].confirm.header, 'aurora')
  await calls[0].confirm.accept()
  assert.deepEqual(plain(deleted), ['/admin/extensions/theme/aurora'])
  assert.equal(notices.at(-1).severity, 'success')
  fail = true
  await calls[0].confirm.accept()
  assert.equal(notices.at(-1).severity, 'error')
  assert.equal(removal.removing.value, false)
  assert.equal(reloads, 2)
})

test('rebuild prompt opens after an install that asks for it and keeps the preset sides', async () => {
  let reloads = 0
  const { module } = composable('composables/useExtensions')
  const rebuild = module.useExtensionRebuild(async () => void reloads++)
  await rebuild.afterInstall({ steps: { enable: true } })
  assert.equal(rebuild.open.value, false)
  await rebuild.afterInstall({ steps: { rebuild: true }, sides: ['admin'] })
  assert.equal(rebuild.open.value, true)
  assert.deepEqual(plain(rebuild.sides.value), ['admin'])
  assert.equal(reloads, 2)
})

test('catalog: failed refresh keeps entries and reports the error', async () => {
  const { module, notices } = composable('composables/useExtensionCatalog', {
    api: { get: async () => networkError() },
  })
  const catalog = module.useExtensionCatalog('module', () => {})
  catalog.entries.value = [{ id: 'forum', key: 's:forum' }]
  await assert.doesNotReject(catalog.load())
  assert.equal(catalog.loading.value, false)
  assert.equal(catalog.entries.value.length, 1)
  assert.equal(notices.length, 1)
})

test('catalog: installing keys entries by source and clears the installing marker on failure', async () => {
  const api = {
    get: async () => ({
      data: { entries: [{ id: 'forum', source: { id: 's1' } }], sources: [{ id: 's1', error: 'rate limit' }, { id: 's2' }] },
    }),
    post: async () => networkError(),
  }
  const { module } = composable('composables/useExtensionCatalog', { api })
  const catalog = module.useExtensionCatalog('module', () => {})
  await catalog.load()
  assert.equal(catalog.entries.value[0].key, 's1:forum')
  assert.deepEqual(plain(catalog.failedSources.value.map((source) => source.id)), ['s1'])
  await assert.doesNotReject(catalog.install(catalog.entries.value[0]))
  assert.equal(catalog.installing.value, null)
  assert.equal(await catalog.installFromUrl('https://example.org/a.zip', ''), false)
})

test('licenses: a failed load stops loading and shows the licensing error text', async () => {
  const { module } = composable('composables/useLicenses', { api: { get: async () => networkError() } })
  const licenses = module.useLicenses()
  await licenses.load()
  assert.equal(licenses.loading.value, false)
  assert.equal(licenses.error.value, 'licensing.error.operation_failed')
})

test('licenses: a failed activation returns nothing, releases the pending flag and keeps the message', async () => {
  const api = {
    post: async () => {
      throw { response: { data: { message: 'licensing.error.license_denied' } } }
    },
  }
  const { module } = composable('composables/useLicenses', { api })
  const licenses = module.useLicenses()
  assert.equal(await licenses.activate({ kind: 'module', id: 'a', productId: 'p', releaseId: 'r', licenseKey: 'k' }), null)
  assert.equal(licenses.pending.value, false)
  assert.equal(licenses.error.value, 'licensing.error.license_denied')
})

test('updates: a failed action reports the message from the server and releases the busy flag', async () => {
  const api = {
    post: async () => {
      throw { isAxiosError: true, response: { data: { message: 'updates.error.stale_plan' } } }
    },
  }
  const { module } = composable('composables/useUpdates', { api, messages: { 'updates.error.stale_plan': 'Stale plan' } })
  const state = module.useUpdates()
  assert.equal(await state.action('plan', {}), false)
  assert.equal(state.busy.value, false)
  assert.equal(state.error.value, 'Stale plan')
})

test('updates: an unknown error key falls back to the generic operation message', () => {
  const { module } = composable('composables/useUpdates', { api: {} })
  assert.equal(module.useUpdates().message('updates.error.nope'), 'updates.operation_failed')
})

test('updates: actions are ignored while another job is pending', async () => {
  let posted = false
  const api = {
    post: async () => {
      posted = true
    },
  }
  const { module } = composable('composables/useUpdates', { api })
  const state = module.useUpdates()
  state.status.value = { configured: true, installation: null, operations: [], jobs: [{ state: 'running', createdAt: '' }] }
  assert.equal(await state.action('plan', {}), false)
  assert.equal(posted, false)
})

test('update setup: a failed check shows the check error and a failed connect shows the connect error', async () => {
  const api = { get: async () => networkError(), post: async () => networkError() }
  const { module } = composable('composables/useUpdateSetup', { api, globals: { setTimeout: () => 0 } })
  const setup = module.useUpdateSetup(() => {})
  await setup.check()
  assert.equal(setup.busy.value, false)
  assert.equal(setup.error.value, 'updates.setup.check_failed')
  await setup.connect()
  assert.equal(setup.busy.value, false)
  assert.equal(setup.error.value, 'updates.setup.connect_failed')
})

test('update setup: a ready discovery notifies the page that updates are connected', async () => {
  let connected = 0
  const api = {
    get: async () => ({
      data: { state: 'ready', mode: 'managed', checks: { linux: true, writable: true }, canConnect: null, pterodactylAvailable: false },
    }),
  }
  const { module } = composable('composables/useUpdateSetup', { api })
  const setup = module.useUpdateSetup(() => connected++)
  await setup.check()
  assert.equal(connected, 1)
  assert.deepEqual(plain(setup.checks.value.map((item) => item.key)), ['linux', 'writable'])
})

test('pterodactyl: only panel error keys reach the user, everything else becomes the generic message', async () => {
  let message = 'updates.error.pterodactyl_permission'
  const api = {
    post: async () => {
      throw { response: { data: { message } } }
    },
  }
  const { module } = composable('composables/useUpdatePterodactyl', {
    api,
    globals: { reactive: (value) => value },
  })
  const ptero = module.useUpdatePterodactyl(() => {})
  await ptero.inspect()
  assert.equal(ptero.error.value, 'updates.error.pterodactyl_permission')
  assert.equal(ptero.busy.value, false)
  message = 'Internal error'
  await ptero.inspect()
  assert.equal(ptero.error.value, 'updates.ptero.failed')
})
