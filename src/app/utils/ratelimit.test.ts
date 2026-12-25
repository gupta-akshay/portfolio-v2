import assert from 'node:assert/strict';
import { test } from 'node:test';
import type { NextRequest } from 'next/server';
import { rateLimit } from './ratelimit.ts';

const from = (ip: string) =>
  ({ headers: new Headers({ 'x-forwarded-for': ip }) }) as NextRequest;

test('blocks past the limit, per visitor and per route, until the window ends', (t) => {
  t.mock.timers.enable({ apis: ['Date'], now: 1_000_000 });
  const a = { id: 'a', limit: 2, windowMs: 10_000 };

  assert.equal(rateLimit(from('1.1.1.1'), a).ok, true);
  assert.equal(rateLimit(from('1.1.1.1'), a).ok, true);
  assert.deepEqual(rateLimit(from('1.1.1.1'), a), {
    ok: false,
    retryAfterSec: 10,
  });

  assert.equal(rateLimit(from('2.2.2.2'), a).ok, true);
  assert.equal(rateLimit(from('1.1.1.1'), { ...a, id: 'b' }).ok, true);

  t.mock.timers.tick(10_000);
  assert.equal(rateLimit(from('1.1.1.1'), a).ok, true);
});
