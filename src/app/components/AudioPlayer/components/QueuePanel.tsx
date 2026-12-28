'use client';

import React, { useEffect, useState } from 'react';
import Icon from '@/app/components/Icon/Icon';
import { Track } from '@/app/types';
import { formatTime } from '../utils';
import styles from '../AudioPlayer.module.scss';

interface QueuePanelProps {
  isVisible: boolean;
  queueTracks: Track[];
  isShuffleActive: boolean;
  onToggleShuffle: () => void;
  onClose: () => void;
  onTrackSelect: (index: number) => void;
  onRemoveFromQueue: (index: number) => void;
  onReorderQueue: (fromIndex: number, toIndex: number) => void;
}

/** The closed drawer is inert, which would drop keyboard focus */
const focusToggle = () => document.getElementById('queue-toggle')?.focus();

const QueuePanel: React.FC<QueuePanelProps> = ({
  isVisible,
  queueTracks,
  isShuffleActive,
  onToggleShuffle,
  onClose,
  onTrackSelect,
  onRemoveFromQueue,
  onReorderQueue,
}) => {
  const [draggedIndex, setDraggedIndex] = useState<number | null>(null);
  const [dragOverIndex, setDragOverIndex] = useState<number | null>(null);

  useEffect(() => {
    if (!isVisible) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key !== 'Escape') return;
      onClose();
      focusToggle();
    };
    document.addEventListener('keydown', onKeyDown);
    return () => document.removeEventListener('keydown', onKeyDown);
  }, [isVisible, onClose]);

  const handleDrop = (e: React.DragEvent, index: number) => {
    e.preventDefault();
    if (draggedIndex !== null && draggedIndex !== index) {
      onReorderQueue(draggedIndex, index);
    }
    setDraggedIndex(null);
    setDragOverIndex(null);
  };

  return (
    <aside
      className={styles.queuePanel}
      data-visible={isVisible || undefined}
      aria-label='Playback queue'
      inert={!isVisible}
    >
      <div className={styles.queueHeader}>
        <h2 className={styles.queueTitle}>Up next</h2>
        {/* The bar has no room for this on a phone */}
        <button
          type='button'
          className={styles.queueShuffle}
          onClick={onToggleShuffle}
          title='Shuffle'
          aria-label='Toggle shuffle'
          aria-pressed={isShuffleActive}
        >
          <Icon name='shuffle' />
        </button>
        <button
          type='button'
          onClick={() => {
            onClose();
            focusToggle();
          }}
          aria-label='Close queue'
        >
          <Icon name='times' />
        </button>
      </div>

      <div className={styles.queueBody}>
        {queueTracks.length > 0 ? (
          queueTracks.map((track, index) => {
            const label = track.name || track.title;
            const duration = track.duration;

            return (
              <div
                key={`queue-${track.id}-${index}`}
                className={styles.queueRow}
                data-dragover={dragOverIndex === index || undefined}
                draggable
                onDragStart={() => setDraggedIndex(index)}
                onDragOver={(e) => {
                  e.preventDefault();
                  setDragOverIndex(index);
                }}
                onDragLeave={() => setDragOverIndex(null)}
                onDrop={(e) => handleDrop(e, index)}
                onDragEnd={() => {
                  setDraggedIndex(null);
                  setDragOverIndex(null);
                }}
              >
                <button
                  type='button'
                  className={styles.queueRowButton}
                  onClick={() => onTrackSelect(index)}
                  title='Drag to reorder'
                >
                  <span className={styles.queueIndex}>{index + 1}</span>
                  <span className={styles.queueRowInfo}>
                    <span className={styles.queueRowTitle}>{label}</span>
                    <span className={styles.queueRowMeta}>
                      {track.artist}
                      {duration ? ` · ${formatTime(duration)}` : ''}
                    </span>
                  </span>
                </button>
                <button
                  type='button'
                  className={styles.queueRemove}
                  onClick={(e) => {
                    e.stopPropagation();
                    onRemoveFromQueue(index);
                  }}
                  aria-label={`Remove ${label} from queue`}
                >
                  <Icon name='times' />
                </button>
              </div>
            );
          })
        ) : (
          <p className={styles.queueEmpty}>
            Queue is empty. Pick a track to fill it.
          </p>
        )}
      </div>
    </aside>
  );
};

export default QueuePanel;
