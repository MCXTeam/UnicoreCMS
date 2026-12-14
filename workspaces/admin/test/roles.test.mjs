import { createRequire } from 'node:module'
import assert from 'node:assert/strict'
import { test } from 'node:test'
import { createLoader } from './support/load.mjs'
import { plain } from './support/plain.mjs'

const require = createRequire(new URL('../package.json', import.meta.url))
const roles = require('unicore-common/roles')

const roleUtils = createLoader({ packages: { 'unicore-common/roles': roles } })('utils/role.ts')

function roleAdmin(api, { notices = [], confirmations = [] } = {}) {
  const globals = {
    ref: (value) => ({ value }),
    useNuxtApp: () => ({ $api: api }),
    useI18n: () => ({ t: (key) => key }),
    useNotify: () => ({
      error: (error, fallback) => notices.push({ severity: 'error', error, fallback }),
      success: (detail) => notices.push({ severity: 'success', detail }),
    }),
    useConfirmAction: () => ({ remove: (options) => confirmations.push(options) }),
  }
  return createLoader({ globals, packages: { 'unicore-common/roles': roles } })('composables/useRoleAdmin.ts').useRoleAdmin()
}

const failing = (status) => async () => {
  throw Object.assign(Error('Network Error'), status ? { response: { status } } : {})
}

test('load: failure releases the spinner and reports the error', async () => {
  const notices = []
  const admin = roleAdmin({ get: failing() }, { notices })
  await assert.doesNotReject(admin.load())
  assert.equal(admin.loading.value, false)
  assert.equal(admin.loaded.value, false)
  assert.equal(notices.at(-1)?.severity, 'error')
})

test('load: stores roles and marks the list as loaded', async () => {
  const admin = roleAdmin({ get: async () => ({ data: [{ id: 'default' }] }) })
  await admin.load()
  assert.deepEqual(plain(admin.roles.value), [{ id: 'default' }])
  assert.equal(admin.loaded.value, true)
  assert.equal(admin.loading.value, false)
})

test('create: network failure releases saving and reports the invalid data fallback', async () => {
  const notices = []
  const admin = roleAdmin({ post: failing(), get: async () => ({ data: [] }) }, { notices })
  const done = await admin.create({ ...roleUtils.blankRole(), id: 'qa' })
  assert.equal(done, false)
  assert.equal(admin.saving.value, false)
  assert.equal(notices.at(-1).severity, 'error')
  assert.equal(notices.at(-1).fallback, 'admin.invalid_data')
})

test('create: a conflict reports that the role already exists', async () => {
  const notices = []
  const admin = roleAdmin({ post: failing(409) }, { notices })
  await admin.create({ ...roleUtils.blankRole(), id: 'qa' })
  assert.equal(notices.at(-1).fallback, 'admin.role_exists')
})

test('create: sends the form without the badge image and reloads the list', async () => {
  const sent = []
  let reloaded = 0
  const notices = []
  const admin = roleAdmin(
    {
      post: async (url, body) => sent.push({ url, body }),
      get: async () => {
        reloaded++
        return { data: [] }
      },
    },
    { notices },
  )
  const done = await admin.create({ ...roleUtils.blankRole(), id: 'qa', name: 'qa', badge_image: 'x.png' })
  assert.equal(done, true)
  assert.equal(sent[0].url, '/admin/roles')
  assert.equal('badge_image' in sent[0].body, false)
  assert.equal(sent[0].body.id, 'qa')
  assert.equal(reloaded, 1)
  assert.equal(notices.at(-1).severity, 'success')
  assert.equal(admin.saving.value, false)
})

test('update: omits the id from the payload and failure releases saving', async () => {
  const sent = []
  const admin = roleAdmin({ patch: async (url, body) => sent.push({ url, body }), get: async () => ({ data: [] }) })
  assert.equal(await admin.update({ ...roleUtils.blankRole(), id: 'qa', badge_image: 'x.png' }), true)
  assert.equal(sent[0].url, '/admin/roles/qa')
  assert.equal('id' in sent[0].body, false)
  assert.equal('badge_image' in sent[0].body, false)

  const failed = roleAdmin({ patch: failing() })
  assert.equal(await failed.update({ ...roleUtils.blankRole(), id: 'qa' }), false)
  assert.equal(failed.saving.value, false)
})

test('remove: asks for confirmation, deletes and reloads, failure still releases the spinner', async () => {
  const confirmations = []
  const deleted = []
  const admin = roleAdmin({ delete: async (url) => deleted.push(url), get: async () => ({ data: [] }) }, { confirmations })
  admin.remove('qa')
  assert.equal(deleted.length, 0)
  await confirmations[0].accept()
  assert.deepEqual(deleted, ['/admin/roles/qa'])
  assert.equal(admin.loading.value, false)

  const notices = []
  const failed = roleAdmin({ delete: failing(), get: async () => ({ data: [] }) }, { confirmations, notices })
  failed.remove('qa')
  await confirmations.at(-1).accept()
  assert.equal(notices.at(-1).severity, 'error')
  assert.equal(failed.loading.value, false)
})

test('roleFormFrom copies only form fields and detaches the permission list', () => {
  const perms = ['panel.access']
  const form = roleUtils.roleFormFrom({ id: 'qa', perms, grantable: true, extra: 1, referal_percent: null })
  assert.deepEqual(Object.keys(form).sort(), Object.keys(roleUtils.blankRole()).sort())
  assert.notEqual(form.perms, perms)
  assert.deepEqual(plain(form.perms), ['panel.access'])
  assert.equal(form.priority, 0)
})

test('hasGradient is true only for gradient badge effects', () => {
  assert.equal(roleUtils.hasGradient(roles.RoleBadgeEffect.Gradient), true)
  assert.equal(roleUtils.hasGradient(roles.RoleBadgeEffect.AnimatedGradient), true)
  assert.equal(roleUtils.hasGradient(roles.RoleBadgeEffect.Neon), false)
  assert.equal(roleUtils.hasGradient(roles.RoleBadgeEffect.None), false)
})

test('role id pattern accepts lowercase latin letters only', () => {
  assert.equal(roleUtils.ROLE_ID_PATTERN.test('moderator'), true)
  assert.equal(roleUtils.ROLE_ID_PATTERN.test('Moderator'), false)
  assert.equal(roleUtils.ROLE_ID_PATTERN.test('mod_1'), false)
})
