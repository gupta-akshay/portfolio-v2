import { ReactNode } from 'react';
import Letters from '@/app/components/Letters/Letters';

import styles from './PageHeader.module.scss';

/** Poster-sized page title with an optional intro beside it. */
export default function PageHeader({
  title,
  children,
}: {
  title: string;
  children?: ReactNode;
}) {
  return (
    <header className={styles.header}>
      <h1 className={styles.title} aria-label={title}>
        <Letters>{title}</Letters>
        <i aria-hidden='true'>.</i>
      </h1>
      {children && <div className={styles.intro}>{children}</div>}
    </header>
  );
}
