import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import { describe, it } from 'node:test';

const require = createRequire(import.meta.url);

const { ADMIN_ROUTE_ACCESS, PERMISSIONS, routeAccessPermissions } = require('unicore-common/permissions');

describe('Доступ к страницам админки', () => {
  it('каждое право маршрута есть в каталоге ядра', () => {
    const unknown = Object.entries(ADMIN_ROUTE_ACCESS).flatMap(([route, access]) =>
      routeAccessPermissions(access)
        .filter((key) => !(key in PERMISSIONS))
        .map((key) => `${route}: ${key}`),
    );

    assert.deepEqual(unknown, []);
  });

  it('у каждого маршрута есть хотя бы одно право', () => {
    const empty = Object.entries(ADMIN_ROUTE_ACCESS)
      .filter(([, access]) => !routeAccessPermissions(access).length)
      .map(([route]) => route);

    assert.deepEqual(empty, []);
  });
});
