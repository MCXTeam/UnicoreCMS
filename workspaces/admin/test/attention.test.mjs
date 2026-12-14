import assert from 'node:assert/strict'
import { test } from 'node:test'
import { createLoader } from './support/load.mjs'
import { plain } from './support/plain.mjs'

const load = createLoader()
const { buildAttentionItems, attentionCounters, sumAttention, sortAttentionItems } = load('utils/attention.ts')
const { ATTENTION_DEFINITIONS, ATTENTION_TONE_RANK } = load('constants/attention.ts')
const { PUNISHMENT_SECTIONS } = load('constants/punishments.ts')

const translate = (key, params = {}) => `${key}|${params.count}|${params.name}`

const signals = [
  { kind: 'module_update', count: 2 },
  { kind: 'punishment_purchases', count: 3 },
  { kind: 'rcon_failed', count: 5, subject: { id: 'srv-1', name: 'Alpha' } },
  { kind: 'rcon_failed', count: 1, subject: { id: 'srv-2', name: 'Beta' } },
  { kind: 'webhook_failed', count: 4, subject: { id: '12', name: 'Patch notes' } },
]

test('attention feed: sorted error, then wait, then info, keeping server order inside a tone', () => {
  const items = buildAttentionItems(signals, translate)
  assert.deepEqual(
    items.map((item) => item.tone),
    ['error', 'error', 'error', 'wait', 'info'],
  )
  assert.deepEqual(
    items.map((item) => item.kind),
    ['rcon_failed', 'rcon_failed', 'webhook_failed', 'punishment_purchases', 'module_update'],
  )
})

test('attention feed: titles get count and subject name, keys are unique per subject', () => {
  const items = buildAttentionItems(signals, translate)
  assert.equal(items[0].title, 'admin.attention_rcon_failed|5|Alpha')
  assert.equal(new Set(items.map((item) => item.key)).size, items.length)
})

test('attention feed: links point to the deep link of the subject or the section', () => {
  const byKey = Object.fromEntries(buildAttentionItems(signals, translate).map((item) => [item.key, item.to]))
  assert.equal(byKey['rcon_failed:srv-2'], '/servers?rcon=srv-2')
  assert.equal(byKey['webhook_failed:12'], '/news?publish=12')
  assert.equal(byKey['punishment_purchases:'], `/punishments?section=${PUNISHMENT_SECTIONS.purchases}`)
  assert.equal(byKey['module_update:'], '/modules?tab=catalog')
})

test('attention feed: zero counts and unknown kinds are dropped', () => {
  const items = buildAttentionItems(
    [
      { kind: 'rcon_failed', count: 0 },
      { kind: 'unknown', count: 3 },
      { kind: 'theme_broken', count: 1 },
    ],
    translate,
  )
  assert.deepEqual(
    items.map((item) => item.kind),
    ['theme_broken'],
  )
})

test('attention counters: sum per page path with the heaviest tone', () => {
  const counters = plain(attentionCounters(buildAttentionItems(signals, translate)))
  assert.deepEqual(counters['/servers'], { count: 6, tone: 'error' })
  assert.deepEqual(counters['/news'], { count: 4, tone: 'error' })
  assert.deepEqual(counters['/punishments'], { count: 3, tone: 'wait' })
  assert.deepEqual(counters['/modules'], { count: 2, tone: 'info' })
})

test('attention counters: a page with mixed tones takes the heaviest one', () => {
  const counters = plain(
    attentionCounters(
      buildAttentionItems(
        [
          { kind: 'module_update', count: 4 },
          { kind: 'module_broken', count: 1 },
        ],
        translate,
      ),
    ),
  )
  assert.deepEqual(counters['/modules'], { count: 5, tone: 'error' })
})

test('attention sum: skips missing counters and is null when nothing is left', () => {
  assert.equal(sumAttention([undefined, undefined]), null)
  assert.deepEqual(plain(sumAttention([undefined, { count: 2, tone: 'info' }, { count: 1, tone: 'wait' }])), { count: 3, tone: 'wait' })
})

test('attention definitions: every kind has a title, icon, page path and ranked tone', () => {
  for (const definition of Object.values(ATTENTION_DEFINITIONS)) {
    assert.ok(definition.title.startsWith('admin.attention_'))
    assert.ok(definition.icon.startsWith('pi '))
    assert.ok(definition.path.startsWith('/'))
    assert.ok(definition.tone in ATTENTION_TONE_RANK)
  }
})

test('attention sort is stable for equal tones', () => {
  const sorted = sortAttentionItems([
    { id: 1, tone: 'info' },
    { id: 2, tone: 'error' },
    { id: 3, tone: 'info' },
    { id: 4, tone: 'error' },
  ])
  assert.deepEqual(
    sorted.map((item) => item.id),
    [2, 4, 1, 3],
  )
})
