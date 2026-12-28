import assert from 'node:assert/strict';
import { test } from 'node:test';

import { fuse, RANK_CONSTANTS, SEARCHES, STEPS, weightsAt } from './fuse.ts';

const answerRanks = (weights: number[], rankConstant: number) =>
  SEARCHES.map(
    ({ answer, bm25, knn }) =>
      fuse([bm25, knn], weights, rankConstant).findIndex(
        ({ doc }) => doc === answer
      ) + 1
  );

test('matches the worked example in the Elasticsearch reference', () => {
  const hits = fuse(
    [
      [4, 3, 2, 1],
      [3, 2, 1, 5],
    ],
    [1, 1],
    1
  );

  assert.deepEqual(
    hits.slice(0, 3).map(({ doc, score }) => [doc, score.toFixed(7)]),
    [
      [3, '0.8333334'],
      [2, '0.5833334'],
      [4, '0.5000000'],
    ]
  );
});

test('a weight scales its own list, and equal scores keep index order', () => {
  assert.deepEqual(
    fuse([[2], [1]], [1, 1], 60).map(({ doc }) => doc),
    [1, 2]
  );
  assert.deepEqual(
    fuse([[2], [1]], [1, 0.9], 60).map(({ doc }) => doc),
    [2, 1]
  );
});

// The post and the figure both say this
test('equal weights keep right answers in the top two, except at 1', () => {
  assert.deepEqual(answerRanks(weightsAt(0), 60), [1, 2, 2]);
  assert.deepEqual(answerRanks(weightsAt(0), 10), [1, 2, 2]);
  assert.deepEqual(answerRanks(weightsAt(0), 1), [3, 2, 2]);
});

test('each direction fixes one search, and no setting fixes them all', () => {
  assert.deepEqual(answerRanks(weightsAt(-3), 60), [1, 1, 2]);
  assert.deepEqual(answerRanks(weightsAt(1), 60), [1, 2, 1]);

  for (const rankConstant of RANK_CONSTANTS) {
    for (let lean = -STEPS; lean <= STEPS; lean++) {
      assert(answerRanks(weightsAt(lean), rankConstant).some((r) => r !== 1));
    }
  }
});
