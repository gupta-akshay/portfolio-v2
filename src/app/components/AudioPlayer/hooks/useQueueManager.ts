import { useState } from 'react';
import { Track } from '@/app/types';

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

  // Toggle shuffle mode. An empty queue (after a reload or a shared link) would
  // leave nothing to shuffle, so fill it with every other track.
  const toggleShuffle = (currentIndex: number | null) => {
    if (!isShuffleActive) {
      setQueue((current) =>
        shuffled(
          current.length > 0
            ? current
            : tracks.filter((_, i) => i !== currentIndex)
        )
      );
    }
    setIsShuffleActive(!isShuffleActive);
  };

  // Toggle queue visibility
  const toggleQueueVisibility = () => {
    setIsQueueVisible((prev) => !prev);
  };

  // Rebuild the queue around a picked track: the tracks after it, or every
  // other track in random order when shuffling
  const queueFrom = (index: number) => {
    setQueue(
      isShuffleActive
        ? shuffled(tracks.filter((_, i) => i !== index))
        : tracks.slice(index + 1)
    );
  };

  const advanceQueue = (count: number) => {
    setQueue((current) => current.slice(count));
  };

  // Get the next track index
  const getNextTrackIndex = (currentIndex: number | null) => {
    if (tracks.length === 0) return null;

    if (currentIndex === null) return 0;

    if (queue.length > 0) {
      const nextTrack = queue[0];
      if (!nextTrack) return Math.min(currentIndex + 1, tracks.length - 1);

      setQueue((prevQueue) => prevQueue.slice(1));

      const idx = tracks.findIndex((track) => track.id === nextTrack.id);
      return idx !== -1 ? idx : currentIndex;
    }

    return Math.min(currentIndex + 1, tracks.length - 1);
  };

  // Get the previous track index
  const getPreviousTrackIndex = (currentIndex: number | null) => {
    if (tracks.length === 0) return null;
    return currentIndex === null
      ? tracks.length - 1
      : Math.max(currentIndex - 1, 0);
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
