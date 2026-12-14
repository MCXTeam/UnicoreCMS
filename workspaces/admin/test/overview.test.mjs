import { createRequire } from 'node:module'
import assert from 'node:assert/strict'
import { test } from 'node:test'
import { createLoader } from './support/load.mjs'
import { plain } from './support/plain.mjs'

const require = createRequire(new URL('../package.json', import.meta.url))
const load = createLoader({ packages: { 'unicore-common/audit': require('unicore-common/audit') } })
const { dialogHeader } = load('utils/dialog.ts')
const { navigationItemFor, isRouteActive } = load('utils/navigation.ts')
const { serverDownAttention } = load('utils/attention.ts')
const { logTarget } = load('utils/logs.ts')

const translate = (key, params = {}) => `${key}|${params.name ?? ''}|${params.count ?? ''}`

test('dialog header: new entity uses its own key, edit names the entity, nameless edit falls back', () => {
  assert.equal(dialogHeader(translate, 'admin.dialog_new_product', false, 'ignored'), 'admin.dialog_new_product||')
  assert.equal(dialogHeader(translate, 'admin.dialog_new_product', true, '  QA Product '), 'admin.dialog_edit_named|QA Product|')
  assert.equal(dialogHeader(translate, 'admin.dialog_new_product', true, null), 'admin.dialog_edit||')
  assert.equal(dialogHeader(translate, 'admin.dialog_new_product', true, '   '), 'admin.dialog_edit||')
})

const groups = [
  { id: 'overview', items: [{ label: 'overview', icon: '', to: '/' }] },
  {
    id: 'store',
    items: [
      { label: 'catalog', icon: '', to: '/store/products' },
      { label: 'store', icon: '', to: '/store' },
      { label: 'periods', icon: '', to: '/donate/periods' },
    ],
  },
]

test('navigation title: the longest matching item wins, root only matches exactly', () => {
  assert.equal(navigationItemFor(groups, '/')?.label, 'overview')
  assert.equal(navigationItemFor(groups, '/store/products')?.label, 'catalog')
  assert.equal(navigationItemFor(groups, '/store/products/12')?.label, 'catalog')
  assert.equal(navigationItemFor(groups, '/store/kits')?.label, 'store')
  assert.equal(navigationItemFor(groups, '/unknown'), null)
  assert.equal(isRouteActive('/storefront', '/store'), false)
})

const entry = (id, online) => ({ online, players: 0, maxplayers: 10, record: 0, record_today: 0, server: { id, name: id.toUpperCase() } })

test('server attention: one down server keeps its name, several collapse into one row', () => {
  assert.deepEqual(plain(serverDownAttention([entry('a', true), entry('b', true)], translate)), [])

  const single = serverDownAttention([entry('a', false), entry('b', true)], translate)
  assert.equal(single.length, 1)
  assert.equal(single[0].key, 'server-a')
  assert.equal(single[0].title, 'admin.attention_server_down|A|')

  const many = serverDownAttention([entry('a', false), entry('b', false), entry('c', false), entry('d', true)], translate)
  assert.equal(many.length, 1)
  assert.equal(many[0].key, 'servers-down')
  assert.equal(many[0].title, 'admin.attention_servers_down||3')
  assert.equal(many[0].meta, 'A, B, C')
  assert.equal(many[0].to, '/servers')
})

const UUID = '782630c6-9ab0-421b-b9c0-575fed1ecfd9'

test('log target: name first, link only for user uuid, raw id marked as raw', () => {
  assert.deepEqual(plain(logTarget({ targetType: 'user', targetName: 'Steve', targetId: UUID })), {
    label: 'Steve',
    raw: false,
    to: `/users/${UUID}`,
  })
  assert.deepEqual(plain(logTarget({ targetType: 'user', targetName: null, targetId: UUID })), {
    label: UUID,
    raw: true,
    to: `/users/${UUID}`,
  })
  assert.deepEqual(plain(logTarget({ targetType: 'user', targetName: 'Steve', targetId: 'Steve' })), { label: 'Steve', raw: false })
  assert.deepEqual(plain(logTarget({ targetType: 'role', targetName: 'Admin', targetId: UUID })), { label: 'Admin', raw: false })
  assert.deepEqual(plain(logTarget({ targetType: 'payment', targetName: null, targetId: '42' })), { label: '42', raw: true })
  assert.equal(logTarget({ targetType: 'payment', targetName: ' ', targetId: null }), null)
})
