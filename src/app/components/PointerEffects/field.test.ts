import assert from 'node:assert/strict';
import { test } from 'node:test';
import { advance, CELL, cellCentre, type Field } from './field.ts';

const FRAME = 1 / 60;
const at = (column: number, row: number) => ({
  x: (column + 0.5) * CELL,
  y: (row + 0.5) * CELL,
});
const run = (field: Field, pointer: { x: number; y: number } | null) => {
  let frames = 0;
  while (advance(field, pointer, FRAME)) {
    frames++;
    assert.ok(frames < 300, 'never settles');
  }
  return frames;
};

test('a resting pointer holds the cells around it and stops the loop', () => {
  const field: Field = { cells: new Map(), rings: [] };
  const pointer = at(10, 20);
  assert.equal(run(field, pointer), 0);

  const [key, level] = [...field.cells].toSorted((a, b) => b[1] - a[1])[0]!;
  assert.deepEqual(cellCentre(key), pointer);
  assert.equal(level, 1);
});

test('the trail fades to nothing once the pointer leaves', () => {
  const field: Field = { cells: new Map(), rings: [] };
  advance(field, at(10, 20), FRAME);
  advance(field, at(30, 20), FRAME);
  assert.ok(run(field, null) > 0);
  assert.equal(field.cells.size, 0);
});

test('a ring travels outwards and is gone when it reaches its limit', () => {
  const field: Field = {
    cells: new Map(),
    rings: [{ ...at(30, 30), radius: 0 }],
  };
  for (let i = 0; i < 12; i++) advance(field, null, FRAME);
  const far = [...field.cells].filter(
    ([key]) => Math.abs(cellCentre(key).x - at(30, 30).x) > 100
  );
  assert.ok(far.length > 0);

  run(field, null);
  assert.equal(field.rings.length, 0);
  assert.equal(field.cells.size, 0);
});
