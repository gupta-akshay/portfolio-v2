import Image from 'next/image';
import { condensePeaks, wavePath } from '@/app/components/AudioPlayer/utils';
import { experienceData } from '@/app/utils/data/experience';
import { formatDateRange } from '@/app/utils/helpers/format';
import { getTrackPeaks } from '@/app/utils/trackPeaks';
import { musicContent } from '@/lib/site-content';
import Arrangement from './Arrangement';
import { buildTimeline } from './timeline';

import styles from './Experience.module.scss';

const BAR_COUNT = 160;

/**
 * My career laid out like a DAW arrangement: a lane per company, a clip per
 * role, length to scale. Each clip shows the slice of my own track that falls
 * at the same point on the axis.
 */
export default function Experience() {
  const { lanes, years } = buildTimeline(experienceData);
  const bars = condensePeaks(
    getTrackPeaks(musicContent.signatureTrack.path) ?? '',
    BAR_COUNT
  );

  return (
    <Arrangement
      years={years}
      lanes={lanes.map((lane) => ({
        company: lane.company,
        clips: lane.clips.map((clip) => {
          const slice = bars.slice(
            Math.floor(clip.from * BAR_COUNT),
            Math.ceil(clip.to * BAR_COUNT)
          );
          return {
            id: clip.id,
            label: clip.shortTitle,
            position: clip.position,
            from: clip.from,
            to: clip.to,
            barCount: slice.length,
            wave: wavePath(slice),
            panel: (
              <>
                <div className={styles.role}>
                  <Image
                    src={lane.logo}
                    alt=''
                    width={56}
                    height={56}
                    className={styles.logo}
                  />
                  <div>
                    <h3>{clip.position}</h3>
                    <p>
                      {lane.company} · {lane.location}
                    </p>
                    <p className={styles.dates}>
                      {formatDateRange(clip.startDate, clip.endDate)}
                    </p>
                  </div>
                </div>
                <p className={styles.description}>{clip.description}</p>
              </>
            ),
          };
        }),
      }))}
    />
  );
}
