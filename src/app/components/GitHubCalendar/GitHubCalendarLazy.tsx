'use client';

import dynamic from 'next/dynamic';

import styles from './GitHubCalendar.module.scss';

const GitHubCalendarGrid = dynamic(() => import('./GitHubCalendar'), {
  ssr: false,
});

export default function GitHubCalendarLazy({ username }: { username: string }) {
  return (
    <>
      <div className='section-title'>
        <h2>GitHub activity</h2>
        <a
          href={`https://github.com/${username}`}
          target='_blank'
          rel='noopener noreferrer'
        >
          @{username} →
        </a>
      </div>
      <div className={`slab pop ${styles.calendar}`}>
        <GitHubCalendarGrid username={username} />
      </div>
    </>
  );
}
