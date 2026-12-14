import assert from 'node:assert/strict'
import { test } from 'node:test'
import { createLoader } from './support/load.mjs'
import { plain } from './support/plain.mjs'

const load = createLoader()
const { filterPaletteItems, toPaletteItem } = load('utils/search.ts')
const { PALETTE_SOURCES } = load('constants/search.ts')

test('palette filter: matches label and meta case-insensitively and respects the limit', () => {
  const items = ['Alpha', 'alphabet', 'Beta'].map((label, index) => ({ key: String(index), label, meta: `ID ${index}`, to: '/' }))
  assert.deepEqual(
    filterPaletteItems(items, 'ALPHA', 10).map((item) => item.key),
    ['0', '1'],
  )
  assert.deepEqual(
    filterPaletteItems(items, 'id 2', 10).map((item) => item.key),
    ['2'],
  )
  assert.equal(filterPaletteItems(items, 'a', 2).length, 2)
})

test('palette sources: every source owns a page path and links edit results through the shared edit key', () => {
  const ids = PALETTE_SOURCES.map((source) => source.id)
  assert.equal(new Set(ids).size, ids.length)
  for (const source of PALETTE_SOURCES) {
    assert.ok(source.path.startsWith('/'))
    if (source.id === 'users') continue
    const row = { id: 'x y', name: 'Name', title: 'Title', grantable: true, version: null }
    const item = toPaletteItem(source, row, 'pi pi-page')
    assert.equal(item.to, `${source.path}?edit=${encodeURIComponent('x y')}`)
    assert.equal(item.icon, 'pi pi-page')
    assert.equal(item.key, `${source.id}-x y`)
    assert.equal(item.skin, undefined)
  }
})

test('palette sources: players keep their own profile link and skin', () => {
  const users = PALETTE_SOURCES.find((source) => source.id === 'users')
  const item = toPaletteItem(users, { uuid: 'u-1', username: 'Steve', email: 's@x', skin: null }, 'pi pi-users')
  assert.equal(item.to, '/users/u-1')
  assert.equal(item.skin, null)
  assert.equal(item.meta, 's@x')
})

test('palette sources: roles that cannot be edited are not offered', () => {
  const roles = PALETTE_SOURCES.find((source) => source.id === 'roles')
  assert.deepEqual(
    roles
      .rows([
        { id: 'a', grantable: true },
        { id: 'b', grantable: false },
      ])
      .map((role) => role.id),
    ['a'],
  )
  assert.deepEqual(plain(roles.rows(null)), [])
})
