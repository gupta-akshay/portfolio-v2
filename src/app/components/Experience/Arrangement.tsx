'use client';

import { CSSProperties, KeyboardEvent, ReactNode, useState } from 'react';

import styles from './Experience.module.scss';

interface Clip {
  id: string;
  label: string;
  position: string;
  from: number;
  to: number;
  barCount: number;
  wave: string;
  panel: ReactNode;
}

interface ArrangementProps {
  lanes: { company: string; clips: Clip[] }[];
  years: { year: number; at: number }[];
}

const percent = (fraction: number) => `${(fraction * 100).toFixed(3)}%`;

/** Tabs drawn as clips on a timeline. Arrow keys move through time. */
export default function Arrangement({ lanes, years }: ArrangementProps) {
  const clips = lanes
    .flatMap((lane) => lane.clips)
    .sort((a, b) => a.from - b.from);
  const [activeId, setActiveId] = useState(clips.at(-1)?.id);
  const active = clips.find((clip) => clip.id === activeId);

  const handleKeyDown = (event: KeyboardEvent) => {
    const index = clips.findIndex((clip) => clip.id === activeId);
    const next = {
      ArrowLeft: clips[index - 1],
      ArrowRight: clips[index + 1],
      Home: clips[0],
      End: clips.at(-1),
    }[event.key];
    if (!next) return;

    event.preventDefault();
    setActiveId(next.id);
    document.getElementById(`role-tab-${next.id}`)?.focus();
  };

  return (
    <div className={`${styles.arrangement} pop`}>
      <div className={styles.scroller}>
        <div className={styles.canvas}>
          <div className={styles.ruler} aria-hidden='true'>
            {years.map(({ year, at }) => (
              <span key={year} style={{ left: percent(at) }}>
                {year}
              </span>
            ))}
          </div>

          <div role='tablist' aria-label='Roles, oldest to newest'>
            {lanes.map((lane) => (
              <div key={lane.company} className={styles.lane}>
                <span className={styles.laneName}>{lane.company}</span>
                <div className={styles.clips}>
                  {lane.clips.map((clip) => (
                    <button
                      key={clip.id}
                      id={`role-tab-${clip.id}`}
                      type='button'
                      role='tab'
                      // Starts with the text on screen, so voice control finds it
                      aria-label={`${clip.label}: ${clip.position}, ${lane.company}`}
                      aria-selected={clip.id === activeId}
                      aria-controls={`role-panel-${clip.id}`}
                      tabIndex={clip.id === activeId ? 0 : -1}
                      className={styles.clip}
                      style={{
                        left: percent(clip.from),
                        // The extra 3px lets neighbouring clips share one rule
                        width: `calc(${percent(clip.to - clip.from)} + 3px)`,
                      }}
                      onClick={() => setActiveId(clip.id)}
                      onKeyDown={handleKeyDown}
                    >
                      <span>{clip.label}</span>
                      <svg
                        viewBox={`0 0 ${clip.barCount * 4} 32`}
                        preserveAspectRatio='none'
                        aria-hidden='true'
                      >
                        <path d={clip.wave} />
                      </svg>
                    </button>
                  ))}
                </div>
              </div>
            ))}
          </div>

          {active && (
            <div
              className={styles.playhead}
              style={{ '--fraction': active.to } as CSSProperties}
              aria-hidden='true'
            />
          )}
        </div>
      </div>

      <div className={styles.panels}>
        {clips.map((clip) => (
          <div
            key={clip.id}
            id={`role-panel-${clip.id}`}
            role='tabpanel'
            aria-labelledby={`role-tab-${clip.id}`}
            className={styles.panel}
            data-active={clip.id === activeId}
          >
            {clip.panel}
          </div>
        ))}
      </div>
    </div>
  );
}
