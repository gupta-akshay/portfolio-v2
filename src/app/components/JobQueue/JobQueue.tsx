'use client';

import { CSSProperties, useEffect, useState } from 'react';

import Icon from '@/app/components/Icon/Icon';

import {
  JOB_COUNT,
  simulate,
  statusAt,
  type Mode,
  type Run,
  type Segment,
} from './simulate';

import styles from './JobQueue.module.scss';

const MODES: { mode: Mode; label: string }[] = [
  { mode: 'none', label: 'No lock' },
  { mode: 'for-update', label: 'FOR UPDATE' },
  { mode: 'skip-locked', label: 'SKIP LOCKED' },
];
const WORKER_COUNTS = [2, 4, 6];
const JOBS = Array.from({ length: JOB_COUNT }, (_, i) => i + 1);
const LEGEND = [
  { kind: 'claim', label: 'Claiming a row' },
  { kind: 'run', label: 'Running that job' },
  { kind: 'repeat', label: 'Running it again' },
  { kind: 'wait', label: 'Waiting for a lock' },
  { kind: 'stuck', label: 'Worker dead, row still running' },
];
const STEP_MS = 120;

const nameOf = (worker: number) => 'ABCDEF'[worker]!;
const lookOf = ({ kind, repeat }: Segment) => (repeat ? 'repeat' : kind);

function explain(mode: Mode, { segments, changes, end }: Run): string[] {
  const runs = segments.filter(({ kind }) => kind === 'run');
  const repeats = runs.filter(({ repeat }) => repeat).length;
  const waited = segments
    .filter(({ kind }) => kind === 'wait')
    .reduce((total, { from, to }) => total + to - from, 0);
  const left = JOBS.filter(
    (job) => statusAt({ segments, changes, end }, job, end) !== 'done'
  ).length;
  const stuck = segments.findLast(({ kind }) => kind === 'stuck');

  if (left) {
    return [
      `${left} of ${JOB_COUNT} jobs never finished.`,
      'Every worker is dead. The jobs are safe in the table, waiting for a new one.',
    ];
  }
  if (stuck) {
    return [
      `Worker ${nameOf(stuck.worker)} died running job ${stuck.job}.`,
      'The row still says running, so nobody touches it. Once its lease ends it goes back to pending and another worker can take it.',
    ];
  }
  return {
    none: [
      `${repeats} of ${runs.length} runs were repeats.`,
      'Workers read the same pending row before any of them marks it as running, so they all run it.',
    ],
    'for-update': [
      `No repeats, ${waited} steps waiting.`,
      'Everyone wants the oldest row, so they line up behind whoever has locked it.',
    ],
    'skip-locked': [
      'No repeats and no waiting.',
      'Each worker steps over locked rows and takes the next free one.',
    ],
  }[mode];
}

/** What every worker is doing at one step, for the slider's spoken value. */
function describe({ segments, end }: Run, workers: number, at: number) {
  const doing = Array.from({ length: workers }, (_, worker) => {
    const now = segments.find(
      (s) => s.worker === worker && s.from <= at && s.to > at
    );
    const job = now && `job ${now.job}`;
    const action = {
      none: 'is idle',
      claim: `claims ${job}`,
      run: `runs ${job}`,
      wait: `waits for ${job}`,
      stuck: `is dead, ${job} still running`,
    }[now?.kind ?? 'none'];
    return `${nameOf(worker)} ${action}`;
  });
  return `Step ${at} of ${end}. ${doing.join(', ')}.`;
}

/** Workers claiming jobs three ways. Readers can replay it and kill workers. */
export default function JobQueue() {
  const [mode, setMode] = useState<Mode>('none');
  const [workers, setWorkers] = useState(4);
  const [crashes, setCrashes] = useState<Record<number, number>>({});
  // Infinity shows the finished chart, whatever its length
  const [time, setTime] = useState(Infinity);
  const [started, setStarted] = useState(false);

  const run = simulate(mode, workers, crashes);
  const at = Math.min(time, run.end);
  const finished = at === run.end;
  const playing = started && !finished;
  // One scale for all three modes, so their charts can be compared
  const span = Math.max(
    run.end,
    ...MODES.map((option) => simulate(option.mode, workers).end)
  );
  const [headline, reason] = explain(mode, run);

  useEffect(() => {
    if (!playing) return;
    const timer = setInterval(() => setTime((t) => t + 1), STEP_MS);
    return () => clearInterval(timer);
  }, [playing]);

  const restart = () => {
    setCrashes({});
    setTime(playing ? 0 : Infinity);
  };

  const togglePlay = () => {
    if (finished) setTime(0);
    setStarted(!playing);
  };

  const toggleCrash = (worker: number) => {
    const next = { ...crashes };
    if (worker in next) {
      delete next[worker];
    } else {
      // On a finished chart there is no "now", so stop it inside its second job
      const runs = run.segments.filter(
        (s) => s.worker === worker && s.kind === 'run'
      );
      const target = runs[1] ?? runs[0];
      next[worker] =
        finished && target ? Math.round((target.from + target.to) / 2) : at;
    }
    setCrashes(next);
    if (finished) setTime(Infinity);
  };

  return (
    <figure
      className={`slab ${styles.queue}`}
      style={{ '--at': at / span } as CSSProperties}
      aria-label='Job queue simulation'
    >
      <div className={styles.controls}>
        <div role='group' aria-label='How workers claim a job'>
          {MODES.map((option) => (
            <button
              key={option.mode}
              type='button'
              className='chip'
              aria-pressed={mode === option.mode}
              onClick={() => {
                setMode(option.mode);
                restart();
              }}
            >
              {option.label}
            </button>
          ))}
        </div>
        <div role='group' aria-label='Number of workers'>
          <span aria-hidden='true'>Workers</span>
          {WORKER_COUNTS.map((count) => (
            <button
              key={count}
              type='button'
              className='chip'
              aria-pressed={workers === count}
              onClick={() => {
                setWorkers(count);
                restart();
              }}
            >
              {count}
            </button>
          ))}
        </div>
      </div>

      <output className={styles.headline}>{headline}</output>
      <output className={styles.reason}>{reason}</output>

      <div className={styles.lanes}>
        {Array.from({ length: workers }, (_, worker) => {
          const segments = run.segments.filter((s) => s.worker === worker);
          const jobs = segments
            .filter(({ kind }) => kind === 'run')
            .map(({ job }) => job);
          return (
            <div key={worker} className={styles.lane}>
              <button
                type='button'
                className='chip'
                aria-pressed={worker in crashes}
                onClick={() => toggleCrash(worker)}
              >
                Kill {nameOf(worker)}
              </button>
              <div
                className={styles.track}
                role='img'
                aria-label={`Worker ${nameOf(worker)} runs jobs ${jobs.join(', ')}`}
              >
                {segments
                  .filter(({ from }) => from < at)
                  .map((segment) => (
                    <span
                      key={`${segment.kind}-${segment.from}`}
                      className={`${styles.mark} ${styles.block}`}
                      data-look={lookOf(segment)}
                      style={
                        {
                          '--from': segment.from / span,
                          '--to': Math.min(segment.to, at) / span,
                        } as CSSProperties
                      }
                    >
                      {(segment.kind === 'run' || segment.kind === 'stuck') &&
                        segment.job}
                    </span>
                  ))}
              </div>
            </div>
          );
        })}

        <div className={styles.lane}>
          <button
            type='button'
            className='chip'
            aria-label={playing ? 'Pause' : 'Play'}
            onClick={togglePlay}
          >
            <Icon name={playing ? 'pause' : 'play'} />
          </button>
          <input
            type='range'
            min={0}
            max={span}
            value={at}
            aria-label='Time'
            aria-valuetext={describe(run, workers, at)}
            onChange={(event) => {
              const value = Number(event.target.value);
              setStarted(false);
              setTime(value >= run.end ? Infinity : value);
            }}
          />
        </div>
      </div>

      <div
        className={styles.jobs}
        role='list'
        aria-label='Rows in the jobs table'
      >
        {JOBS.map((job) => {
          const status = statusAt(run, job, at);
          const runs = run.segments.filter(
            (s) => s.kind === 'run' && s.job === job && s.from < at
          );
          return (
            <div
              key={job}
              role='listitem'
              data-status={status}
              data-repeated={runs.some(({ repeat }) => repeat)}
            >
              <span className='visually-hidden'>Job </span>
              {job}
              {runs.length > 1 && <b>×{runs.length}</b>}
              <span className='visually-hidden'>, {status}</span>
            </div>
          );
        })}
      </div>

      <div className={styles.legend} aria-hidden='true'>
        {LEGEND.filter(({ kind }) =>
          run.segments.some((segment) => lookOf(segment) === kind)
        ).map(({ kind, label }) => (
          <span key={kind}>
            <i className={styles.mark} data-look={kind} />
            {label}
          </span>
        ))}
      </div>

      <figcaption>
        Not to scale: a real claim takes milliseconds, which makes repeats rarer
        than this and harder to catch. The rules were checked against PostgreSQL
        17.
      </figcaption>
    </figure>
  );
}
