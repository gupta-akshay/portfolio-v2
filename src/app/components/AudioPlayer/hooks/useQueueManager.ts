import { useState } from 'react';
import { Track } from '@/app/types';
import { adjacentIndex } from '../trackFilter';

/** Fisher-Yates shuffle, returning a new array. */
const shuffled = (tracks: Track[]): Track[] => {
  const result = [...tracks];
  for (let i = result.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [result[i], result[j]] = [result[j]!, result[i]!];
  }
  return result;
};

export const useQueueManager = (tracks: Track[]) => {
  const [queue, setQueue] = useState<Track[]>([]);
  // Ids of the filtered list playback started from, so it does not run on into
  // tracks the listener filtered out. Null when it started from the full list.
  const [scope, setScope] = useState<ReadonlySet<string> | null>(null);
  // Whether the queue has held the list being played. From then on an empty queue
  // is the end of it; before, after a reload or a shared link, tracks play in
  // list order.
  const [isListQueued, setIsListQueued] = useState(false);
  const [isShuffleActive, setIsShuffleActive] = useState(false);
  const [isQueueVisible, setIsQueueVisible] = useState(false);
  const queuedTrackIds = new Set(queue.map((track) => track.id));

  // Add a track to the queue
  const addToQueue = (track: Track) => {
    setQueue((prevQueue) => [...prevQueue, track]);
  };

  // Remove a track from the queue
  const removeFromQueue = (index: number) => {
    setQueue((prevQueue) => {
      if (index < 0 || index >= prevQueue.length) return prevQueue;

      return prevQueue.slice(0, index).concat(prevQueue.slice(index + 1));
    });
  };

  // Reorder the queue (for drag and drop)
  const reorderQueue = (fromIndex: number, toIndex: number) => {
    if (fromIndex === toIndex) return;

    setQueue((prevQueue) => {
      const newQueue = [...prevQueue];
      const [movedItem] = newQueue.splice(fromIndex, 1);
      if (movedItem) {
        newQueue.splice(toIndex, 0, movedItem);
      }
      return newQueue;
    });
  };

  // Toggle shuffle mode. Without a queued list there is nothing to shuffle, so
  // fill the queue with the rest of the list playback started from, or with every
  // other track when that list held only this one.
  const toggleShuffle = (currentIndex: number | null) => {
    if (!isShuffleActive) {
      const others = tracks.filter((_, i) => i !== currentIndex);
      const inScope = others.filter(({ id }) => !scope || scope.has(id));
      const rest = inScope.length > 0 ? inScope : others;
      setQueue((current) =>
        shuffled(isListQueued && current.length > 0 ? current : rest)
      );
      setIsListQueued(true);
    }
    setIsShuffleActive(!isShuffleActive);
  };

  // Toggle queue visibility
  const toggleQueueVisibility = () => {
    setIsQueueVisible((prev) => !prev);
  };

  // Rebuild the queue around a track picked from `list`, which may be filtered:
  // the tracks after it, or every other one in random order when shuffling
  const queueFrom = (picked: Track, list: Track[]) => {
    setScope(
      list.length < tracks.length ? new Set(list.map(({ id }) => id)) : null
    );
    setQueue(
      isShuffleActive
        ? shuffled(list.filter((track) => track !== picked))
        : list.slice(list.indexOf(picked) + 1)
    );
    setIsListQueued(true);
  };

  const advanceQueue = (count: number) => {
    setQueue((current) => current.slice(count));
  };

  /**
   * Take the next track off the queue. Null at the end; the current index when
   * the track is queued after itself.
   */
  const getNextTrackIndex = (currentIndex: number) => {
    const nextTrack = queue[0];
    if (nextTrack) {
      advanceQueue(1);
      const index = tracks.findIndex((track) => track.id === nextTrack.id);
      return index === -1 ? null : index;
    }

    return isListQueued ? null : adjacentIndex(tracks, currentIndex, 1, scope);
  };

  /**
   * The track before this one in the list playback started from, if any. This one
   * goes back on the queue, so that next returns to it.
   */
  const getPreviousTrackIndex = (currentIndex: number) => {
    const previousIndex = adjacentIndex(tracks, currentIndex, -1, scope);
    if (previousIndex !== null) {
      setQueue((current) => [tracks[currentIndex]!, ...current]);
    }
    return previousIndex;
  };

  return {
    queue,
    queuedTrackIds,
    isShuffleActive,
    isQueueVisible,
    addToQueue,
    removeFromQueue,
    reorderQueue,
    toggleShuffle,
    toggleQueueVisibility,
    queueFrom,
    advanceQueue,
    getNextTrackIndex,
    getPreviousTrackIndex,
  };
};
