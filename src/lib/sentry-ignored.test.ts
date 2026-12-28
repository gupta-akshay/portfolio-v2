import assert from 'node:assert/strict';
import { test } from 'node:test';
import { ignoreErrors } from './sentry-ignored.ts';

const isIgnored = (message: string) =>
  ignoreErrors.some((pattern) => pattern.test(message));

test('dropped connections and link scanners are ignored', () => {
  for (const message of [
    'TypeError: Failed to fetch',
    'TypeError: Failed to fetch (akshaygupta.live)',
    'TypeError: Load failed',
    'TypeError: NetworkError when attempting to fetch resource.',
    'Non-Error promise rejection captured with value: Object Not Found Matching Id:2, MethodName:update, ParamCount:4',
  ]) {
    assert.ok(isIgnored(message), message);
  }
});

test('errors the site can cause are kept', () => {
  for (const message of [
    'Error: HTTP 500',
    'Error: Failed to get audio URL',
    'TypeError: Failed to fetch dynamically imported module: /_next/static/a.js',
    "TypeError: Cannot read properties of undefined (reading 'getTime')",
  ]) {
    assert.ok(!isIgnored(message), message);
  }
});
