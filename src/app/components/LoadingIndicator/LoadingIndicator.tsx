import styles from './LoadingIndicator.module.scss';

export default function LoadingIndicator() {
  return (
    <div className={styles.loading} role='status' aria-label='Loading'>
      <i />
      <i />
      <i />
      <i />
      <i />
    </div>
  );
}
