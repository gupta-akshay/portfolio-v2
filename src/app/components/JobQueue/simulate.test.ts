import assert from 'node:assert/strict';
import { test } from 'node:test';

import { JOB_COUNT, simulate, statusAt, type Run } from './simulate.ts';

const of = (run: Run, kind: string, worker?: number) =>
  run.segments.filter(
    (s) => s.kind === kind && (worker === undefined || s.worker === worker)
  );
const waited = (run: Run) =>
  of(run, 'wait').reduce((total, { from, to }) => total + to - from, 0);
const allDone = (run: Run) =>
  Array.from({ length: JOB_COUNT }, (_, i) =>
    statusAt(run, i + 1, run.end)
  ).every((status) => status === 'done');

test('only unlocked workers repeat jobs, and only SKIP LOCKED never waits', () => {
  for (const workers of [2, 4, 6]) {
    const none = simulate('none', workers);
    const forUpdate = simulate('for-update', workers);
    const skipLocked = simulate('skip-locked', workers);

    for (const run of [none, forUpdate, skipLocked]) assert(allDone(run));
    assert(of(none, 'run').some(({ repeat }) => repeat));
    assert.equal(of(forUpdate, 'run').length, JOB_COUNT);
    assert.equal(of(skipLocked, 'run').length, JOB_COUNT);
    assert(waited(forUpdate) > 0);
    assert.equal(waited(skipLocked), 0);
    assert(skipLocked.end < forUpdate.end && forUpdate.end < none.end);
  }
});

// Seen in PostgreSQL 17: a woken claim locks the newest version of the row
// before it finds the job taken, and holds that lock until it commits.
test('FOR UPDATE makes a worker wait to record a job others are in line for', () => {
  const run = simulate('for-update', 6);
  const [first] = of(run, 'run', 0);
  const [blocked] = of(run, 'wait', 0);
  assert.equal(blocked?.from, first?.to);
  assert.equal(statusAt(run, 1, first!.to), 'running');
  assert.equal(statusAt(run, 1, blocked!.to), 'done');
});

test('a job outlives its worker: the lease ends, then it runs again', () => {
  const run = simulate('skip-locked', 4, { 1: 18 });
  const [stuck] = of(run, 'stuck');
  assert.equal(stuck?.worker, 1);
  assert.equal(statusAt(run, stuck.job, stuck.to - 1), 'running');
  assert.equal(statusAt(run, stuck.job, stuck.to), 'pending');
  const runs = of(run, 'run').filter(({ job }) => job === stuck.job);
  assert.equal(runs.length, 2);
  assert(runs.every(({ repeat }) => !repeat));
  assert(allDone(run));
});

test('a worker killed during its claim gives the row straight back', () => {
  const run = simulate('for-update', 4, { 0: 1 });
  assert.equal(of(run, 'stuck').length, 0);
  assert.equal(of(run, 'claim', 1)[0]?.job, 1);
  assert.equal(of(run, 'claim', 1)[0]?.from, 1);
});

test('a worker killed while recording a job still gets it recorded', () => {
  const [blocked] = of(simulate('for-update', 6), 'wait', 0);
  const run = simulate('for-update', 6, { 0: blocked!.from + 1 });
  assert.equal(of(run, 'stuck').length, 0);
  assert.equal(statusAt(run, 1, blocked!.to), 'done');
  assert.equal(of(run, 'claim', 0).length, 1);
});

test('with every worker dead the run stops and jobs stay pending', () => {
  const run = simulate('skip-locked', 2, { 0: 6, 1: 12 });
  assert.equal(statusAt(run, 1, run.end), 'pending');
  assert(!allDone(run));
});
