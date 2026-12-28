import type { Track } from '@/app/types';

const KINDS = ['Remix', 'Mashup', 'Original', 'Other'] as const;
export type TrackKind = (typeof KINDS)[number];

/** Types are free text in the file names: "Remix 2", "Live Mashup", "Flip"… */
export const trackKind = ({ type = '' }: Pick<Track, 'type'>): TrackKind =>
  KINDS.find((kind) => type.toLowerCase().includes(kind.toLowerCase())) ??
  'Other';

/** Everything else is built on another artist's recording or song. */
export const isDownloadable = (track: Pick<Track, 'type'>): boolean =>
  trackKind(track) === 'Original';

/** Kinds that occur, each with its number of tracks */
export const countKinds = (tracks: Track[]): [TrackKind, number][] =>
  KINDS.map((kind): [TrackKind, number] => [
    kind,
    tracks.filter((track) => trackKind(track) === kind).length,
  ]).filter(([, count]) => count > 0);

/**
 * The nearest track before or after the current one, or null past either end.
 * `scope` holds the ids playback is limited to; null means the whole list.
 */
export const adjacentIndex = (
  tracks: Track[],
  currentIndex: number,
  step: 1 | -1,
  scope: ReadonlySet<string> | null
): number | null => {
  for (let i = currentIndex + step; i >= 0 && i < tracks.length; i += step) {
    if (!scope || scope.has(tracks[i]!.id)) return i;
  }
  return null;
};

/** Every word of the query must appear somewhere in the track's details. */
export const filterTracks = (
  tracks: Track[],
  query: string,
  kind: TrackKind | null
): Track[] => {
  const words = query.toLowerCase().split(/\s+/).filter(Boolean);

  return tracks.filter((track) => {
    if (kind && trackKind(track) !== kind) return false;
    const details = [track.title, track.artist, track.type, track.year]
      .join(' ')
      .toLowerCase();
    return words.every((word) => details.includes(word));
  });
};
