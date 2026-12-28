'use client';

import { useRef, useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import * as Sentry from '@sentry/nextjs';
import { Track } from '@/app/types';
import { logPlayError, useAudioPlayback } from './hooks/useAudioPlayback';
import { useQueueManager } from './hooks/useQueueManager';
import { useKeyboardShortcuts } from './hooks/useKeyboardShortcuts';
import { TrackList, PlayerBar, QueuePanel, Toast } from './components';
import { logger } from '@/app/utils/logger';

const PREFS_KEY = 'audioPlayerPrefs';
/** Pressing previous past this point restarts the track instead of going back */
const RESTART_THRESHOLD_SECONDS = 3;
/** Signed URLs last an hour (see utils/aws.ts); past this an error means expiry */
const URL_LIFETIME_MS = 59 * 60 * 1000;

interface Prefs {
  /** Track id rather than list position: new uploads shift the positions */
  trackId: string | null;
  volume: number;
}

const DEFAULT_PREFS: Prefs = { trackId: null, volume: 0.7 };

function loadPrefs(): Prefs {
  try {
    const raw = localStorage.getItem(PREFS_KEY);
    return raw ? { ...DEFAULT_PREFS, ...JSON.parse(raw) } : DEFAULT_PREFS;
  } catch {
    return DEFAULT_PREFS;
  }
}

function savePrefs(prefs: Prefs) {
  try {
    localStorage.setItem(PREFS_KEY, JSON.stringify(prefs));
  } catch {
    // localStorage unavailable (private browsing etc.)
  }
}

/** Get a signed URL for a track; `download` returns one that saves the file. */
async function fetchTrackUrl(path: string, download = false) {
  const response = await fetch('/api/music/url', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ path, download }),
  });
  if (!response.ok) throw new Error('Failed to get audio URL');
  return (await response.json()) as { url: string; peaks?: string };
}

const AudioPlayer = ({ tracks }: { tracks: Track[] }) => {
  const audioRef = useRef<HTMLAudioElement>(null);
  const [currentUrl, setCurrentUrl] = useState<string | null>(null);
  const [currentPeaks, setCurrentPeaks] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [isMetadataLoaded, setIsMetadataLoaded] = useState(false);
  const [toast, setToast] = useState<string | null>(null);
  const shouldAutoPlayRef = useRef(false);
  const playAttemptInProgressRef = useRef(false);
  const restoringFromStorageRef = useRef(false);
  const urlFetchedAtRef = useRef(0);
  /** Where to pick up again after an expired URL is replaced */
  const resumeAtRef = useRef<{ trackId: string; time: number } | null>(null);
  const [urlRefreshes, setUrlRefreshes] = useState(0);
  const toastTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const {
    currentTrackIndex,
    setCurrentTrackIndex,
    isPlaying,
    setIsPlaying,
    volume,
    setVolume,
    isMuted,
    setIsMuted,
    currentTime,
    setCurrentTime,
    duration,
    setDuration,
    currentTrack,
    seekTo,
    handleVolumeChange,
    toggleMute,
  } = useAudioPlayback(audioRef, tracks);

  const {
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
  } = useQueueManager(tracks);

  const showToast = (message: string) => {
    setToast(message);
    if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
    toastTimerRef.current = setTimeout(() => setToast(null), 2200);
  };

  useEffect(
    () => () => {
      if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
    },
    []
  );

  // Restore persisted volume on mount
  useEffect(() => {
    const prefs = loadPrefs();
    if (prefs.volume !== 0.7) {
      setVolume(prefs.volume);
    }
    // oxlint-disable-next-line react/exhaustive-deps
  }, []);

  // Restore persisted track once tracks are available
  useEffect(() => {
    if (tracks.length === 0 || currentTrackIndex !== null) return;
    const { trackId } = loadPrefs();
    const index = tracks.findIndex((track) => track.id === trackId);
    if (index !== -1) {
      restoringFromStorageRef.current = true;
      setCurrentTrackIndex(index);
    }
    // oxlint-disable-next-line react/exhaustive-deps
  }, [tracks.length]);

  // Persist volume + track whenever they change
  const currentTrackId = currentTrack?.id ?? null;
  useEffect(() => {
    savePrefs({ trackId: currentTrackId, volume });
  }, [currentTrackId, volume]);

  const playCurrentTrack = () => {
    if (currentUrl) {
      // Playing now; a later pause must not be undone by handleCanPlay.
      shouldAutoPlayRef.current = false;
      audioRef.current?.play().catch(logPlayError);
    } else if (isLoading) {
      shouldAutoPlayRef.current = true;
    } else {
      // The track failed to load, so request it again and play.
      setUrlRefreshes((count) => count + 1);
    }
  };

  // Setting the same index again would change nothing, so a track that follows
  // itself is restarted by hand.
  const goToTrack = (index: number) => {
    if (index !== currentTrackIndex) {
      setCurrentTrackIndex(index);
    } else {
      resumeAtRef.current = null;
      seekTo(0);
      playCurrentTrack();
    }
  };

  // Next/previous handlers that use queue management.
  // These are intentionally metric-free — handleEnded calls handleNext for
  // natural track completion, which should not register as a user skip.
  const handleNext = () => {
    if (currentTrackIndex === null) return;
    const nextIndex = getNextTrackIndex(currentTrackIndex);
    if (nextIndex !== null) goToTrack(nextIndex);
  };

  const handlePrevious = () => {
    // Restart the current track when we're past the threshold, matching the
    // behaviour of every other music player.
    const audio = audioRef.current;
    if (audio && audio.currentTime > RESTART_THRESHOLD_SECONDS) {
      seekTo(0);
      return;
    }

    if (currentTrackIndex === null) return;
    const previousIndex = getPreviousTrackIndex(currentTrackIndex);
    if (previousIndex !== null) setCurrentTrackIndex(previousIndex);
  };

  // Wrappers used only for explicit user actions (button / keyboard).
  // handleEnded keeps calling handleNext directly so natural completions
  // are not counted as skips.
  const handleNextUser = () => {
    Sentry.metrics.count('audio.track.skip', 1, {
      attributes: { direction: 'next' },
    });
    handleNext();
  };

  const handlePreviousUser = () => {
    Sentry.metrics.count('audio.track.skip', 1, {
      attributes: { direction: 'previous' },
    });
    handlePrevious();
  };

  const handlePlayPause = () => {
    if (playAttemptInProgressRef.current) {
      return;
    }

    // Ignore rapid toggling
    playAttemptInProgressRef.current = true;
    setTimeout(() => {
      playAttemptInProgressRef.current = false;
    }, 300);

    // Ask the element: while it buffers it is still playing, so a click means
    // pause.
    if (audioRef.current?.paused === false) {
      shouldAutoPlayRef.current = false;
      audioRef.current.pause();
    } else {
      playCurrentTrack();
    }
  };

  const handleAddToQueue = (index: number) => {
    if (index >= 0 && index < tracks.length) {
      const track = tracks[index]!;
      addToQueue(track);
      Sentry.metrics.count('audio.queue.add', 1, {
        attributes: { track_id: track.id, track_name: track.name },
      });
      showToast(`Added to queue: ${track.name || track.title}`);
    }
  };

  // Handle selecting a track from the queue
  const handleQueueTrackSelect = (index: number) => {
    if (index >= 0 && index < queue.length && queue[index]) {
      const trackIndex = tracks.findIndex(
        (track) => track.id === queue[index]!.id
      );
      if (trackIndex !== -1) {
        goToTrack(trackIndex);
        advanceQueue(index + 1);
      }
    }
  };

  // Left attached, the previous track would play, or report its events, under
  // the next one's title.
  const unloadAudio = () => {
    audioRef.current?.removeAttribute('src');
    audioRef.current?.load();
    setCurrentUrl(null);
    setCurrentPeaks(null);
    // Also turns seeking off, or a seek made now would move the next track.
    setDuration(0);
    setIsPlaying(false);
  };

  const handleLoadFailure = () => {
    unloadAudio();
    setIsLoading(false);
    setIsMetadataLoaded(true);
    showToast('Could not load track — press play to retry');
  };

  // Swap in the signed URL for the current track. Readiness is reported by the
  // <audio> element's own loadedmetadata / canplay / error events below, so
  // this only has to fetch the URL and hand it over.
  useEffect(() => {
    const track = currentTrack;
    if (!track) return;

    // A saved position is for retrying the track that failed, not a later visit.
    if (resumeAtRef.current?.trackId !== track.id) resumeAtRef.current = null;

    // A track restored from localStorage, or reloaded while paused, is queued
    // up, not started; anything else means the listener asked for this track
    // and expects it to play.
    if (restoringFromStorageRef.current) {
      shouldAutoPlayRef.current = false;
      restoringFromStorageRef.current = false;
    } else {
      shouldAutoPlayRef.current = true;
    }

    let cancelled = false;

    const loadTrack = async () => {
      unloadAudio();
      setIsLoading(true);
      setIsMetadataLoaded(false);

      try {
        const { url, peaks } = await fetchTrackUrl(track.path);
        if (cancelled) return;

        urlFetchedAtRef.current = Date.now();
        setCurrentUrl(url);
        setCurrentPeaks(peaks ?? null);
      } catch (error) {
        logger.error('Error setting up track:', error);
        if (!cancelled) handleLoadFailure();
      }
    };

    void loadTrack();
    return () => {
      cancelled = true;
    };
    // By id: refreshing the page data passes new track objects, and that must not
    // restart the song.
    // oxlint-disable-next-line react/exhaustive-deps
  }, [currentTrackId, urlRefreshes]);

  const handleTrackSelect = (index: number, from: Track[]) => {
    const track = tracks[index];
    if (!track) return;

    // Selecting the track that is already loaded toggles playback instead of
    // reloading it from scratch. One restored from the last visit has no queue
    // yet, so starting it here builds one like any other pick.
    if (index === currentTrackIndex) {
      if (!isPlaying && queue.length === 0) queueFrom(track, from);
      handlePlayPause();
      return;
    }

    Sentry.metrics.count('audio.track.play', 1, {
      attributes: { track_id: track.id, track_name: track.name },
    });
    setCurrentTrackIndex(index);
    queueFrom(track, from);
  };

  const handleDownload = async (index: number) => {
    const track = tracks[index];
    if (!track) return;

    Sentry.metrics.count('audio.track.download', 1, {
      attributes: { track_id: track.id, track_name: track.name },
    });

    try {
      const { url } = await fetchTrackUrl(track.path, true);
      // The response is an attachment, so this saves the file without leaving
      // the page.
      window.location.assign(url);
    } catch (error) {
      logger.error('Error downloading track:', error);
      showToast('Download failed — please try again');
    }
  };

  const handleShare = async (track: Track) => {
    const link = `${window.location.origin}${window.location.pathname}#${encodeURIComponent(track.id)}`;

    try {
      await navigator.clipboard.writeText(link);
      showToast('Link copied');
    } catch {
      showToast(link);
    }
  };

  const handleVolumeSet = (v: number) => {
    setVolume(v);
    setIsMuted(v === 0);
  };

  const handleToggleShuffle = () => {
    const next = !isShuffleActive;
    Sentry.metrics.count('audio.shuffle.toggle', 1, {
      attributes: { enabled: String(next) },
    });
    toggleShuffle(currentTrackIndex);
  };

  // Global keyboard shortcuts (active when a track is loaded)
  useKeyboardShortcuts({
    enabled: tracks.length > 0 && currentTrackIndex !== null,
    onPlayPause: handlePlayPause,
    onNext: handleNextUser,
    onPrevious: handlePreviousUser,
    onToggleMute: toggleMute,
    volume,
    onVolumeSet: handleVolumeSet,
  });

  // Deep link: /music#<track id> selects that track without autoplaying
  useEffect(() => {
    if (tracks.length === 0 || currentTrackIndex !== null) return;

    const hash = window.location.hash.slice(1);
    if (!hash) return;

    // A hand-edited or truncated fragment (`#%`, `#%ZZ`) makes decodeURIComponent
    // throw; an unusable deep link should be ignored, not break the player.
    let decoded: string;
    try {
      decoded = decodeURIComponent(hash);
    } catch {
      return;
    }

    const index = tracks.findIndex((track) => track.id === decoded);
    if (index !== -1) {
      restoringFromStorageRef.current = true;
      setCurrentTrackIndex(index);
    }
    // oxlint-disable-next-line react/exhaustive-deps
  }, [tracks.length]);

  const handleLoadedMetadata = (e: React.SyntheticEvent<HTMLAudioElement>) => {
    const audio = e.target as HTMLAudioElement;
    setDuration(audio.duration);
    setIsMetadataLoaded(true);

    const resumeAt = resumeAtRef.current;
    resumeAtRef.current = null;
    if (resumeAt && resumeAt.trackId === currentTrackId) {
      audio.currentTime = resumeAt.time;
    }
  };

  const handleTimeUpdate = (e: React.SyntheticEvent<HTMLAudioElement>) => {
    setCurrentTime(e.currentTarget.currentTime);
  };

  const handleCanPlay = () => {
    const audio = audioRef.current;
    if (!audio) return;

    setIsLoading(false);

    if (shouldAutoPlayRef.current) {
      shouldAutoPlayRef.current = false;
      audio.play().catch((error) => {
        logger.error('Auto-play failed:', error);
        setIsPlaying(false);
      });
    }
  };

  const handlePlay = () => {
    setIsPlaying(true);
  };

  const handlePause = () => {
    setIsPlaying(false);
  };

  const handleEnded = () => {
    handleNext();
  };

  const handleError = (e: React.SyntheticEvent<HTMLAudioElement>) => {
    if (!currentTrackId) return;
    // Keep a position still waiting from an earlier failure; this one is at 0.
    if (resumeAtRef.current?.trackId !== currentTrackId) {
      resumeAtRef.current = { trackId: currentTrackId, time: currentTime };
    }

    // An expired URL is replaced and playback picks up where it stopped. Any
    // other failure would only repeat, so the listener decides when to retry.
    if (Date.now() - urlFetchedAtRef.current > URL_LIFETIME_MS) {
      setIsLoading(false);
      restoringFromStorageRef.current = e.currentTarget.paused;
      setUrlRefreshes((count) => count + 1);
    } else {
      handleLoadFailure();
    }
  };

  const handleWaiting = () => {
    setIsLoading(true);
  };

  const handlePlaying = () => {
    setIsLoading(false);
    setIsPlaying(true);
  };

  return (
    <div data-has-bar={!!currentTrack || undefined}>
      {/* Always render the audio element, but with empty src if no track */}
      <audio
        ref={audioRef}
        src={currentUrl || undefined}
        preload='auto'
        crossOrigin='anonymous'
        playsInline
        x-webkit-airplay='allow'
        webkit-playsinline='true'
        x-webkit-playsinline='true'
        onLoadedMetadata={handleLoadedMetadata}
        onTimeUpdate={handleTimeUpdate}
        onCanPlay={handleCanPlay}
        onPlay={handlePlay}
        onPause={handlePause}
        onEnded={handleEnded}
        onError={handleError}
        onWaiting={handleWaiting}
        onPlaying={handlePlaying}
      />

      <TrackList
        tracks={tracks}
        currentTrackIndex={currentTrackIndex}
        isPlaying={isPlaying}
        currentTime={currentTime}
        duration={duration}
        activePeaks={currentPeaks}
        queuedTrackIds={queuedTrackIds}
        onTrackSelect={handleTrackSelect}
        onAddToQueue={handleAddToQueue}
        onShare={handleShare}
        onDownload={handleDownload}
        onSeek={seekTo}
      />

      {/* The bar, queue and toast are viewport-level overlays. Portalling them
          to <body> keeps them out of any ancestor stacking context — otherwise
          a positioned parent traps them beneath the fixed site nav. */}
      {createPortal(
        <>
          {currentTrack && (
            <PlayerBar
              currentTrack={currentTrack}
              peaks={currentPeaks}
              isPlaying={isPlaying}
              isLoading={isLoading || !isMetadataLoaded}
              currentTime={currentTime}
              duration={duration}
              volume={volume}
              isMuted={isMuted || volume === 0}
              isShuffleActive={isShuffleActive}
              isQueueVisible={isQueueVisible}
              onSeek={seekTo}
              onPlayPause={handlePlayPause}
              onPrevious={handlePreviousUser}
              onNext={handleNextUser}
              onToggleShuffle={handleToggleShuffle}
              onToggleQueue={toggleQueueVisibility}
              onToggleMute={toggleMute}
              onVolumeChange={handleVolumeChange}
            />
          )}

          <QueuePanel
            isVisible={isQueueVisible}
            queueTracks={queue}
            isShuffleActive={isShuffleActive}
            onToggleShuffle={handleToggleShuffle}
            onClose={toggleQueueVisibility}
            onTrackSelect={handleQueueTrackSelect}
            onRemoveFromQueue={removeFromQueue}
            onReorderQueue={reorderQueue}
          />

          <Toast message={toast} />
        </>,
        document.body
      )}
    </div>
  );
};

export default AudioPlayer;
