/**
 * A model of workers claiming rows from the `jobs` table in the SKIP LOCKED
 * post. Time moves in whole steps and nothing is random, so a given setup
 * always draws the same chart. Its rules were replayed against PostgreSQL 17.
 */
export type Mode = 'none' | 'for-update' | 'skip-locked';

/** Steps a claim keeps its transaction open. A real one takes milliseconds. */
const CLAIM = 2;
/** Longer than any job takes, so only a dead worker's lease runs out. */
const LEASE = 16;
/** Steps of work in each job, oldest job first. */
const WORK = [6, 8, 5, 7, 9, 5, 8, 6, 7, 5, 8, 6];

export const JOB_COUNT = WORK.length;

export interface Segment {
  worker: number;
  /** `stuck` is a dead worker's job: the row still says running. */
  kind: 'wait' | 'claim' | 'run' | 'stuck';
  /** For `wait`, the first row the worker had to wait for. */
  job: number;
  from: number;
  to: number;
  /** Another worker had already claimed this job. */
  repeat: boolean;
}

type Status = 'pending' | 'running' | 'done';

export interface Run {
  segments: Segment[];
  /** Every change to a row's status, in order. */
  changes: { job: number; status: Status; at: number }[];
  end: number;
}

interface Job {
  id: number;
  work: number;
  status: Status;
  runAt: number;
  claimedAt: number;
  lockedBy: Worker | null;
}

interface Worker {
  id: number;
  alive: boolean;
  doing: Segment | null;
  /** Rows this claim has yet to look at, as they were when it started. */
  candidates: Job[];
  /** A job that is finished but not yet recorded. */
  finished: Job | null;
  waitingFor: Job | null;
  waitingSince: number;
}

export function simulate(
  mode: Mode,
  workerCount: number,
  crashes: Partial<Record<number, number>> = {}
): Run {
  const segments: Segment[] = [];
  const changes: Run['changes'] = [];
  const jobs = WORK.map((work, i): Job => ({
    id: i + 1,
    work,
    status: 'pending',
    runAt: 0,
    claimedAt: 0,
    lockedBy: null,
  }));
  const workers = Array.from({ length: workerCount }, (_, id): Worker => ({
    id,
    alive: true,
    doing: null,
    candidates: [],
    finished: null,
    waitingFor: null,
    waitingSince: 0,
  }));
  let now = 0;

  const setStatus = (job: Job, status: Status) => {
    job.status = status;
    changes.push({ job: job.id, status, at: now });
  };
  const begin = (
    worker: Worker,
    kind: Segment['kind'],
    job: Job,
    to: number,
    repeat = false
  ) => {
    const segment = {
      worker: worker.id,
      kind,
      job: job.id,
      from: now,
      to,
      repeat,
    };
    segments.push(segment);
    return segment;
  };
  // Row locks last until the transaction ends
  const endTransaction = (worker: Worker) => {
    for (const job of jobs) if (job.lockedBy === worker) job.lockedBy = null;
    worker.candidates = [];
    worker.waitingFor = null;
  };
  const isBlocked = (worker: Worker, job: Job) =>
    job.lockedBy !== null && job.lockedBy !== worker;
  const wait = (worker: Worker, job: Job) => {
    if (worker.doing?.kind !== 'wait') {
      worker.doing = begin(worker, 'wait', job, now);
    }
    if (worker.waitingFor === job) return;
    worker.waitingFor = job;
    worker.waitingSince = now;
  };

  /** Takes a worker's statement as far as other workers' locks allow. */
  const proceed = (worker: Worker) => {
    if (worker.doing) worker.doing.to = now;

    if (worker.finished) {
      if (isBlocked(worker, worker.finished)) {
        return wait(worker, worker.finished);
      }
      setStatus(worker.finished, 'done');
      worker.finished = null;
    }

    for (const job of worker.candidates) {
      if (isBlocked(worker, job)) {
        if (mode === 'skip-locked') continue;
        return wait(worker, job);
      }
      // PostgreSQL locks the newest version of the row first and only then
      // checks that it is still pending. Either way it keeps the lock.
      if (mode !== 'none') job.lockedBy = worker;
      if (job.status !== 'pending') continue;
      worker.waitingFor = null;
      worker.doing = begin(worker, 'claim', job, now + CLAIM);
      return;
    }
    worker.doing = null;
    endTransaction(worker);
  };

  for (; ; now++) {
    for (const worker of workers) {
      if (crashes[worker.id] !== now) continue;
      worker.alive = false;
      // PostgreSQL carries out an update it has already received
      if (worker.finished) continue;
      const { doing } = worker;
      const job = doing?.kind === 'run' ? jobs[doing.job - 1]! : null;
      if (doing) doing.to = now;
      worker.doing = null;
      // An open claim rolls back. A committed one stays: nothing tells the row
      // that its worker is gone.
      endTransaction(worker);
      if (job?.status === 'running') begin(worker, 'stuck', job, Infinity);
    }

    for (const worker of workers) {
      const { doing } = worker;
      if (doing?.kind !== 'claim' || doing.to !== now) continue;
      const job = jobs[doing.job - 1]!;
      const repeat = job.status !== 'pending';
      setStatus(job, 'running');
      job.claimedAt = now;
      endTransaction(worker);
      // Uneven speeds, so workers drift apart as real ones do
      const work = job.work + ((worker.id * 3 + job.id) % 5);
      worker.doing = begin(worker, 'run', job, now + work, repeat);
    }

    // Locks go to whoever has waited longest
    workers
      .filter(({ doing }) => doing?.kind === 'wait')
      .sort((a, b) => a.waitingSince - b.waitingSince)
      .forEach(proceed);

    for (const worker of workers) {
      const { doing } = worker;
      if (doing?.kind !== 'run' || doing.to !== now) continue;
      worker.finished = jobs[doing.job - 1]!;
      proceed(worker);
    }

    for (const job of jobs) {
      const expired = now >= job.claimedAt + LEASE;
      if (job.status !== 'running' || !expired || job.lockedBy) continue;
      setStatus(job, 'pending');
      job.runAt = now;
    }
    for (const segment of segments) {
      const { to, job } = segment;
      if (to === Infinity && jobs[job - 1]!.status !== 'running') {
        segment.to = now;
      }
    }

    for (const worker of workers) {
      if (!worker.alive || worker.doing) continue;
      worker.candidates = jobs
        .filter(({ status }) => status === 'pending')
        .sort((a, b) => a.runAt - b.runAt || a.id - b.id);
      proceed(worker);
    }

    if (
      workers.every(({ doing }) => !doing) &&
      jobs.every(({ status }) => status !== 'running')
    ) {
      return { segments, changes, end: now };
    }
  }
}

/** What the `jobs` table says about a job at one moment in the run. */
export const statusAt = ({ changes }: Run, job: number, time: number): Status =>
  changes.findLast((change) => change.job === job && change.at <= time)
    ?.status ?? 'pending';
