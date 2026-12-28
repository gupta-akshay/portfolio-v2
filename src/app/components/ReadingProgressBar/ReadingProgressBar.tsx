'use client';

import { useEffect, useRef } from 'react';

import styles from './ReadingProgressBar.module.scss';

const ReadingProgressBar = () => {
  const barRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    let rafId = 0;

    const update = () => {
      rafId = 0;
      const bar = barRef.current;
      const article = document.querySelector('article');
      if (!bar || !article) return;

      const { top, height } = article.getBoundingClientRect();
      const distance = height - window.innerHeight;
      const progress =
        distance > 0 ? Math.min(1, Math.max(0, -top / distance)) : 1;

      // Written straight to the element: a state update would re-render on
      // every scrolled frame.
      bar.style.transform = `scaleX(${progress})`;
      bar.setAttribute('aria-valuenow', String(Math.round(progress * 100)));
    };

    // Coalesce high-frequency scroll/resize events into one update per frame
    const schedule = () => {
      rafId ||= requestAnimationFrame(update);
    };

    window.addEventListener('scroll', schedule, { passive: true });
    window.addEventListener('resize', schedule);
    update();

    return () => {
      window.removeEventListener('scroll', schedule);
      window.removeEventListener('resize', schedule);
      cancelAnimationFrame(rafId);
    };
  }, []);

  return (
    <div
      ref={barRef}
      className={styles.bar}
      role='progressbar'
      aria-label='Reading progress'
      aria-valuemin={0}
      aria-valuemax={100}
      aria-valuenow={0}
    />
  );
};

export default ReadingProgressBar;
