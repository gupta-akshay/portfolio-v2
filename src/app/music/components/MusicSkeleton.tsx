import styles from './MusicSkeleton.module.scss';

/** The filters and first rows at their final size, so nothing jumps. */
export default function MusicSkeleton() {
  return (
    <div className={styles.skeleton} role='status' aria-label='Loading tracks'>
      <div className={styles.filters} />
      <div className={styles.rows}>
        {Array.from({ length: 8 }, (_, i) => (
          <i key={i} />
        ))}
      </div>
    </div>
  );
}
