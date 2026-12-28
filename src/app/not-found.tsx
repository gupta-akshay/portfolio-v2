'use client';

import { useSyncExternalStore } from 'react';
import Link from 'next/link';

import styles from './styles/sections/notFound.module.scss';

const neverChanges = () => () => {};

export default function NotFound() {
  // The 404 page is prerendered once for every URL, so the requested path is
  // only known in the browser.
  const path = useSyncExternalStore(
    neverChanges,
    () => window.location.pathname,
    () => ''
  );

  return (
    <section id='not-found' className='section'>
      <div className={`container ${styles.layout}`}>
        <div>
          <p className={styles.code}>404</p>
          <h1>Page not found</h1>
          <p className={styles.text}>
            The page you requested does not exist or has been moved.
          </p>
          <div className={styles.actions}>
            <Link href='/' className='px-btn px-btn-theme'>
              Return home
            </Link>
            <Link href='/blog' className='px-btn'>
              Read the blog
            </Link>
          </div>
        </div>

        <figure className={styles.plan}>
          <figcaption>EXPLAIN ANALYZE</figcaption>
          <pre>
            {`SELECT * FROM pages
WHERE path = '${path}';

`}
            <b>Seq Scan on pages</b>
            {`
  (cost=0.00..4.04 rows=1)
  (actual rows=0 loops=1)
  Filter: (path = '${path}')
  Rows Removed by Filter: `}
            <b>all of them</b>
            {`
Planning Time: 0.040 ms
Execution Time: 0.404 ms

(0 rows)`}
          </pre>
        </figure>
      </div>
    </section>
  );
}
