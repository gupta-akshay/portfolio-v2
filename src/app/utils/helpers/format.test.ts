import assert from 'node:assert/strict';
import { test } from 'node:test';
import { formatDate, formatDateRange } from './format.ts';

// West of UTC, midnight UTC on the 1st is still the previous month locally.
process.env.TZ = 'America/New_York';

test('dates on the 1st keep their month west of UTC', () => {
  assert.equal(formatDate('2026-08-01'), '01/Aug/2026');
  assert.equal(
    formatDateRange('2024-01-01', '2024-05-01'),
    'Jan 2024 - May 2024'
  );
});
