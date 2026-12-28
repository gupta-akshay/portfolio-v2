'use client';

import { KeyboardEvent, ReactNode, useState } from 'react';
import Icon from '@/app/components/Icon/Icon';
import { Track } from '@/app/types';
import { decodePeaks, formatTime, wavePath, WAVE_BARS } from '../utils';
import {
  countKinds,
  filterTracks,
  isDownloadable,
  trackKind,
  TrackKind,
} from '../trackFilter';
import WaveformSeeker from './WaveformSeeker';
import styles from '../AudioPlayer.module.scss';

interface TrackListProps {
  tracks: Track[];
  currentTrackIndex: number | null;
  isPlaying: boolean;
  currentTime: number;
  duration: number;
  /** Base64 peaks for the active track, delivered with its signed URL */
  activePeaks: string | null;
  queuedTrackIds: Set<string>;
  /** `from` is the list on screen, which the queue is then built from */
  onTrackSelect: (index: number, from: Track[]) => void;
  onAddToQueue: (index: number) => void;
  onShare: (track: Track) => void;
  onDownload: (index: number) => void;
  onSeek: (time: number) => void;
}

const trackLabel = (track: Track) => track.name || track.title;

/** Meta line under the title — built only from metadata the S3 listing provides */
const trackMeta = (track: Track) =>
  [track.originalArtist, track.artist, track.year]
    .filter((part) => part !== undefined && String(part).trim().length > 0)
    .join(' · ');

/** Arrow keys, Home and End move between the play buttons on screen */
const moveFocus = (e: KeyboardEvent<HTMLElement>) => {
  const buttons = [
    ...e.currentTarget.querySelectorAll<HTMLElement>('[data-row-play]'),
  ];
  const from = buttons.indexOf(e.target as HTMLElement);
  if (from === -1) return;

  const to = {
    ArrowUp: from - 1,
    ArrowDown: from + 1,
    Home: 0,
    End: buttons.length - 1,
  }[e.key];
  if (to === undefined) return;

  e.preventDefault();
  buttons[to]?.focus();
};

interface TrackRowProps {
  track: Track;
  duration: number | undefined;
  isActive: boolean;
  isPlaying: boolean;
  isQueued: boolean;
  onSelect: () => void;
  onAddToQueue: () => void;
  onShare: () => void;
  onDownload: () => void;
  /** The seeker, on the active row only */
  children?: ReactNode;
}

const TrackRow = ({
  track,
  duration,
  isActive,
  isPlaying,
  isQueued,
  onSelect,
  onAddToQueue,
  onShare,
  onDownload,
  children,
}: TrackRowProps) => {
  const label = trackLabel(track);
  const meta = trackMeta(track);

  return (
    <li className={styles.trackRow} data-active={isActive || undefined}>
      {/* The whole row is a click target; the play button is its accessible
          equivalent, so the row itself takes no role or focus. */}
      <div className={styles.trackRowMain} onClick={onSelect}>
        <button
          type='button'
          className={styles.trackPlayButton}
          data-row-play
          onClick={(e) => {
            e.stopPropagation();
            onSelect();
          }}
          aria-label={`${isPlaying ? 'Pause' : 'Play'} ${label}`}
        >
          <Icon name={isPlaying ? 'pause' : 'play'} />
        </button>

        <div className={styles.trackInfo}>
          <div className={styles.trackTitle}>{label}</div>
          {meta && <div className={styles.trackMeta}>{meta}</div>}
        </div>

        {track.wave && (
          <svg
            className={styles.trackWave}
            viewBox={`0 0 ${WAVE_BARS * 4} 32`}
            preserveAspectRatio='none'
            aria-hidden='true'
          >
            <path d={wavePath(decodePeaks(track.wave))} />
          </svg>
        )}

        {track.type?.trim() && (
          <span className={styles.trackBadge} data-kind={trackKind(track)}>
            {track.type}
          </span>
        )}

        <div
          className={styles.trackActions}
          onClick={(e) => e.stopPropagation()}
        >
          {isDownloadable(track) && (
            <button
              type='button'
              onClick={onDownload}
              title='Download'
              aria-label={`Download ${label}`}
            >
              <Icon name='download' />
            </button>
          )}
          <button
            type='button'
            data-queued={isQueued || undefined}
            onClick={onAddToQueue}
            title='Add to queue'
            aria-label={`Add ${label} to queue`}
          >
            <Icon name='plus' />
          </button>
          <button
            type='button'
            className={styles.hideOnMobile}
            onClick={onShare}
            title='Copy share link'
            aria-label={`Copy share link for ${label}`}
          >
            <Icon name='share-nodes' />
          </button>
        </div>

        <span className={styles.trackDuration}>
          {duration ? formatTime(duration) : '--:--'}
        </span>
      </div>
      {children}
    </li>
  );
};

export default function TrackList({
  tracks,
  currentTrackIndex,
  isPlaying,
  currentTime,
  duration,
  activePeaks,
  queuedTrackIds,
  onTrackSelect,
  onAddToQueue,
  onShare,
  onDownload,
  onSeek,
}: TrackListProps) {
  const [query, setQuery] = useState('');
  const [kind, setKind] = useState<TrackKind | null>(null);
  const visible = filterTracks(tracks, query, kind);

  return (
    <>
      <div className={styles.filters}>
        <input
          type='search'
          className='field'
          placeholder='Search title, artist or year'
          aria-label='Search tracks'
          value={query}
          onChange={(e) => setQuery(e.target.value)}
        />
        <div
          className={styles.kinds}
          role='group'
          aria-label='Filter tracks by type'
        >
          {countKinds(tracks).map(([name, count]) => (
            <button
              key={name}
              type='button'
              className='chip'
              aria-pressed={kind === name}
              onClick={() => setKind(kind === name ? null : name)}
            >
              {name}
              <span>{count}</span>
            </button>
          ))}
        </div>
      </div>

      <p className='visually-hidden' role='status'>
        {visible.length} of {tracks.length} tracks shown
      </p>

      {visible.length === 0 ? (
        <div className={styles.noTracks}>
          <p>No tracks match that search.</p>
          <button
            type='button'
            className='px-btn'
            onClick={() => {
              setQuery('');
              setKind(null);
            }}
          >
            Show all tracks
          </button>
        </div>
      ) : (
        <div onKeyDown={moveFocus}>
          <ul className={styles.trackList} aria-label='Tracks'>
            {visible.map((track) => {
              const index = tracks.indexOf(track);
              const isActive = currentTrackIndex === index;

              return (
                <TrackRow
                  key={track.id}
                  track={track}
                  // The loaded audio knows best; until then use the precomputed value
                  duration={
                    isActive && duration > 0 ? duration : track.duration
                  }
                  isActive={isActive}
                  isPlaying={isActive && isPlaying}
                  isQueued={queuedTrackIds.has(track.id)}
                  onSelect={() => onTrackSelect(index, visible)}
                  onAddToQueue={() => onAddToQueue(index)}
                  onShare={() => onShare(track)}
                  onDownload={() => onDownload(index)}
                >
                  {isActive && (
                    <div className={styles.trackSeeker}>
                      <WaveformSeeker
                        peaks={activePeaks}
                        currentTime={currentTime}
                        duration={duration}
                        onSeek={onSeek}
                        variant='row'
                        label={`Seek within ${trackLabel(track)}`}
                      />
                      <div className={styles.trackSeekerTimes}>
                        <span>{formatTime(currentTime)}</span>
                        <span>{formatTime(duration)}</span>
                      </div>
                    </div>
                  )}
                </TrackRow>
              );
            })}
          </ul>
        </div>
      )}
    </>
  );
}
