import assert from 'node:assert/strict';
import { test } from 'node:test';
import { reactionSchema } from './schema.ts';

const valid = {
  blogSlug: 'postgres-mcp-server',
  emoji: '❤️',
  fingerprint: '3b241101-e2bb-4255-8caf-4136c566a962',
};
const accepts = (change: object) =>
  reactionSchema.safeParse({ ...valid, ...change }).success;

test('accepts current and legacy fingerprints', () => {
  assert.ok(accepts({}));
  assert.ok(accepts({ fingerprint: 'k3x9zq' }));
});

test('rejects anything the reaction bar cannot send', () => {
  assert.equal(accepts({ emoji: 'spam' }), false);
  assert.equal(accepts({ blogSlug: '../../etc/passwd' }), false);
  assert.equal(accepts({ fingerprint: '' }), false);
  assert.equal(accepts({ fingerprint: 'a'.repeat(300) }), false);
  assert.equal(accepts({ fingerprint: { $ne: null } }), false);
});
