import assert from 'node:assert/strict';
import { test } from 'node:test';
import { buildTimeline } from './timeline.ts';

const role = (id: string, startDate: string, endDate?: string) => ({
  id,
  position: id,
  shortTitle: id,
  description: '',
  startDate,
  ...(endDate && { endDate }),
});

test('places roles on one axis from the first start date to now', () => {
  const { lanes, years } = buildTimeline(
    [
      {
        company: 'Second',
        location: '',
        logo: '',
        startDate: '2022-01-01',
        roles: [
          role('current', '2023-01-01'),
          role('earlier', '2022-01-01', '2023-01-01'),
        ],
      },
      {
        company: 'First',
        location: '',
        logo: '',
        startDate: '2020-01-01',
        endDate: '2022-01-01',
        roles: [role('junior', '2020-01-01', '2022-01-01')],
      },
    ],
    new Date('2024-01-01')
  );

  const [second, first] = lanes;
  assert.equal(first?.clips[0]?.from, 0);
  assert.equal(first?.clips[0]?.to, second?.clips[0]?.from);
  // Listed newest first in the data, drawn oldest first
  assert.deepEqual(
    second?.clips.map((clip) => clip.id),
    ['earlier', 'current']
  );
  // A role without an end date runs to the edge
  assert.equal(second?.clips[1]?.to, 1);
  // 2024 starts at the very edge, where its label has no room
  assert.deepEqual(
    years.map(({ year }) => year),
    [2021, 2022, 2023]
  );
});
