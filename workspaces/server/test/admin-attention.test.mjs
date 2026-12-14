import assert from 'node:assert/strict';
import { mkdtemp, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { after, test } from 'node:test';
import { compileSource } from './helpers/compile-source.mjs';

const directory = await mkdtemp(join(tmpdir(), 'unicore-attention-'));
after(() => rm(directory, { recursive: true, force: true }));
const { AttentionService } = await compileSource('admin/dashboard/attention.service.ts', directory);

const everything = { rconServers: null, purchases: true, webhooks: true, extensions: true };

function build(overrides = {}) {
  const calls = [];
  const track =
    (name, value) =>
    async (...args) => {
      calls.push(name);
      if (value instanceof Error) throw value;
      if (typeof value === 'function') return value(...args);
      return value;
    };
  const deps = {
    rconCounts: track('rcon', [
      { serverId: 'a', name: 'Alpha', count: 2 },
      { serverId: 'b', name: 'Beta', count: 5 },
      { serverId: 'c', name: 'Gamma', count: 0 },
    ]),
    purchases: track('purchases', 3),
    webhookCounts: track('webhooks', [{ newsId: 7, title: 'News', count: 1 }]),
    modules: track('modules', [{ status: 'broken' }, { status: 'active' }, { status: 'broken' }]),
    themes: () => {
      calls.push('themes');
      return { themes: [{ status: 'incompatible' }, { status: 'broken' }, { status: 'active' }] };
    },
    catalog: track('catalog', (kind) => ({ entries: kind === 'module' ? [{ status: 'update' }, { status: 'installed' }] : [] })),
    ...overrides,
  };
  const service = new AttentionService(
    { countFailedByServer: deps.rconCounts },
    { countFailedByNews: deps.webhookCounts },
    { countActivePurchases: deps.purchases },
    { find: deps.modules },
    { find: deps.themes },
    { catalog: deps.catalog },
  );
  return { service, calls };
}

test('отдаёт сигналы в порядке видов, внутри вида по убыванию и без нулей', async () => {
  const { service } = build();
  const signals = await service.signals(everything, {});

  assert.deepEqual(signals, [
    { kind: 'rcon_failed', count: 5, subject: { id: 'b', name: 'Beta' } },
    { kind: 'rcon_failed', count: 2, subject: { id: 'a', name: 'Alpha' } },
    { kind: 'punishment_purchases', count: 3 },
    { kind: 'webhook_failed', count: 1, subject: { id: '7', name: 'News' } },
    { kind: 'module_broken', count: 2 },
    { kind: 'theme_broken', count: 2 },
    { kind: 'module_update', count: 1 },
  ]);
});

test('упавший источник пропускается, остальные отдаются', async () => {
  const { service } = build({
    webhookCounts: async () => {
      throw new Error('db down');
    },
  });
  const kinds = (await service.signals(everything, {})).map((signal) => signal.kind);

  assert.ok(!kinds.includes('webhook_failed'));
  assert.ok(kinds.includes('rcon_failed') && kinds.includes('module_update'));
});

test('зависший источник обрезается по таймауту', async () => {
  const { service } = build({ catalog: () => new Promise(() => {}) });
  const started = Date.now();
  const kinds = (await service.signals(everything, {})).map((signal) => signal.kind);

  assert.ok(Date.now() - started < 5000);
  assert.ok(!kinds.includes('module_update'));
  assert.ok(kinds.includes('module_broken'));
});

test('источники без права не вызываются', async () => {
  const { service, calls } = build();
  const signals = await service.signals({ rconServers: false, purchases: false, webhooks: false, extensions: false }, {});

  assert.deepEqual(signals, []);
  assert.deepEqual(calls, []);
});

test('список серверов передаётся в очередь RCON как есть', async () => {
  let received;
  const { service } = build({
    rconCounts: async (servers) => {
      received = servers;
      return [];
    },
  });
  await service.signals({ ...everything, rconServers: ['a'] }, {});

  assert.deepEqual(received, ['a']);
});
