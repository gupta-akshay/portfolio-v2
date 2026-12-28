import { CSSProperties } from 'react';
import Link from 'next/link';
import Icon from '@/app/components/Icon/Icon';
import { condensePeaks, formatTime } from '@/app/components/AudioPlayer/utils';
import { musicContent } from '@/lib/site-content';
import { getTrackDuration, getTrackPeaks } from '@/app/utils/trackPeaks';

import styles from './HeroWave.module.scss';

const { path: TRACK_KEY, title } = musicContent.signatureTrack;
const BAR_COUNT = 120;

/**
 * The real waveform of one of my own tracks. Scrolling the hero away plays it;
 * the bars react to the pointer. Links to that track on /music.
 */
export default function HeroWave() {
  const peaks = getTrackPeaks(TRACK_KEY);
  if (!peaks) return null;

  return (
    <Link
      href={`/music#${encodeURIComponent(TRACK_KEY)}`}
      className={styles.wave}
    >
      <span className={`container ${styles.label}`}>
        <span className={styles.play}>
          <Icon name='play' />
        </span>
        <span>
          <strong>I also make music</strong>
          <span className={styles.meta}>
            {title} · Original · {formatTime(getTrackDuration(TRACK_KEY) ?? 0)}
          </span>
        </span>
      </span>
      <span className={styles.bars} aria-hidden='true'>
        {condensePeaks(peaks, BAR_COUNT).map((height, i) => (
          <i
            key={i}
            style={{ '--h': height.toFixed(2), '--i': i } as CSSProperties}
          />
        ))}
      </span>
    </Link>
  );
}
