import { createRequire } from 'node:module'
import assert from 'node:assert/strict'
import { test } from 'node:test'
import { createLoader } from './support/load.mjs'
import { plain } from './support/plain.mjs'

const require = createRequire(new URL('../package.json', import.meta.url))
const permissions = require('unicore-common/permissions')

const { createPermissionSelection, matchesPermissionQuery } = createLoader({
  packages: { 'unicore-common/permissions': permissions },
})('utils/permission-selection.ts')


permissions.registerPermissions({
  'qa.default.read': { group: 'qa', granted: true },
  'qa.safe.one': { group: 'qa' },
  'qa.safe.two': { group: 'qa' },
  'qa.risky.wipe': { group: 'qa', danger: true },
  'qa.closed.admin': { group: 'qa' },
})

const catalog = [
  ...Object.entries(permissions.PERMISSIONS).map(([key, meta]) => ({ key, ...meta, grantable: true })),
  { key: 'qa.default.read', group: 'qa', granted: true, grantable: true },
  { key: 'qa.safe.one', group: 'qa', grantable: true },
  { key: 'qa.safe.two', group: 'qa', grantable: true },
  { key: 'qa.risky.wipe', group: 'qa', danger: true, grantable: true },
  { key: 'qa.closed.admin', group: 'qa', grantable: false },
]

const group = catalog.filter((entry) => entry.group === 'qa')
const selection = createPermissionSelection(catalog)

test('toggle turns a permission on and off again', () => {
  const on = selection.toggle([], 'qa.safe.one')
  assert.deepEqual(plain(on), ['qa.safe.one'])
  assert.equal(selection.isOn(on, 'qa.safe.one'), true)
  assert.deepEqual(plain(selection.toggle(on, 'qa.safe.one')), [])
})

test('a wildcard covers a permission and switching it off writes a deny entry', () => {
  const patterns = ['panel.users.*']
  assert.equal(selection.isOn(patterns, 'panel.users.read'), true)
  assert.equal(selection.isCovered(patterns, 'panel.users.read'), true)
  const next = selection.toggle(patterns, 'panel.users.read')
  assert.ok(next.includes('!panel.users.read'))
  assert.equal(selection.isOn(next, 'panel.users.read'), false)
  assert.equal(selection.isOn(next, 'panel.users.create'), true)
})

test('a default permission is on until denied', () => {
  assert.equal(selection.isOn([], 'qa.default.read'), true)
  const denied = selection.toggle([], 'qa.default.read')
  assert.deepEqual(plain(denied), ['!qa.default.read'])
  assert.equal(selection.isOn(denied, 'qa.default.read'), false)
  assert.deepEqual(plain(selection.toggle(denied, 'qa.default.read')), [])
})

test('a permission the admin cannot grant stays untouched', () => {
  const patterns = ['qa.safe.one']
  assert.equal(selection.toggle(patterns, 'qa.closed.admin'), patterns)
  assert.equal(selection.isLocked(group.find((entry) => entry.key === 'qa.closed.admin')), true)
})

test('group selection without consent skips dangerous and locked permissions', () => {
  const on = selection.toggleGroup([], group)
  assert.equal(selection.isOn(on, 'qa.safe.one'), true)
  assert.equal(selection.isOn(on, 'qa.safe.two'), true)
  assert.equal(selection.isOn(on, 'qa.risky.wipe'), false)
  assert.equal(selection.isOn(on, 'qa.closed.admin'), false)
  const state = selection.groupState(on, group)
  assert.equal(state.all, false)
  assert.equal(state.some, true)
  assert.equal(state.enabled, 3)
  assert.equal(state.total, group.length)
  assert.deepEqual(plain(selection.dangerToEnable(on, group).map((entry) => entry.key)), ['qa.risky.wipe'])
})

test('group selection with consent grants dangerous ones and a full group turns off entirely', () => {
  const on = selection.toggleGroup([], group, true)
  assert.equal(selection.isOn(on, 'qa.risky.wipe'), true)
  assert.equal(selection.isOn(on, 'qa.closed.admin'), false)
  assert.equal(selection.groupState(on, group).all, true)
  assert.deepEqual(plain(selection.dangerToEnable(on, group)), [])
  const off = selection.toggleGroup(on, group)
  assert.equal(selection.isOn(off, 'qa.safe.one'), false)
  assert.equal(selection.isOn(off, 'qa.risky.wipe'), false)
  assert.equal(selection.isOn(off, 'qa.default.read'), false)
})

test('group state is partial when only some permissions are on', () => {
  const state = selection.groupState(['qa.safe.one'], group)
  assert.equal(state.all, false)
  assert.equal(state.some, true)
})

test('server scope entries are read, replaced and narrowed back', () => {
  const key = 'panel.dashboard.purchases'
  const scoped = selection.setScope([key], key, ['alpha', 'beta'])
  assert.deepEqual(plain(scoped), [`${key}.alpha`, `${key}.beta`])
  assert.deepEqual(plain(selection.scopeIds(scoped, key)), ['alpha', 'beta'])
  assert.equal(selection.isOn(scoped, key), true)
  const all = selection.setScope(scoped, key, [])
  assert.deepEqual(plain(all), [key])
})

test('toggling a scope id removes it and switching the last one off removes the permission', () => {
  const key = 'panel.dashboard.purchases'
  const ids = ['alpha', 'beta']
  const first = selection.toggleScopeId([key], key, 'alpha', ids, true)
  assert.deepEqual(plain(first), [`${key}.beta`])
  const collapsed = selection.toggleScopeId(first, key, 'alpha', ids, true)
  assert.deepEqual(plain(collapsed), [key])
  const kept = selection.toggleScopeId(first, key, 'alpha', ids, false)
  assert.deepEqual(plain(kept).sort(), [`${key}.alpha`, `${key}.beta`])
  const last = selection.toggleScopeId([`${key}.beta`], key, 'beta', ids, true)
  assert.equal(selection.isOn(last, key), false)
})

test('search matches the name and the key case-insensitively', () => {
  assert.equal(matchesPermissionQuery('', 'panel.users.read', 'Просмотр игроков'), true)
  assert.equal(matchesPermissionQuery('  USERS.read ', 'panel.users.read', 'Просмотр'), true)
  assert.equal(matchesPermissionQuery('игрок', 'panel.users.read', 'Просмотр игроков'), true)
  assert.equal(matchesPermissionQuery('nothing', 'panel.users.read', 'Просмотр игроков'), false)
})
