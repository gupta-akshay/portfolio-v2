/**
 * Utility functions for the audio player
 */

/**
 * Format time in seconds to MM:SS format
 */
export const formatTime = (time: number): string => {
  if (isNaN(time)) return '0:00';

  const minutes = Math.floor(time / 60);
  const seconds = Math.floor(time % 60);
  return `${minutes}:${seconds.toString().padStart(2, '0')}`;
};

const decodedPeaksCache = new Map<string, number[]>();

/**
 * Decode base64 peak data (one byte per bucket) into 0..1 amplitudes.
 *
 * Peaks are precomputed from the real audio by `pnpm peaks:generate` and
 * delivered alongside the signed URL in the /api/music/url response.
 */
export const decodePeaks = (encoded: string): number[] => {
  const cached = decodedPeaksCache.get(encoded);
  if (cached) return cached;

  try {
    const binary = atob(encoded);
    const peaks = new Array<number>(binary.length);
    for (let i = 0; i < binary.length; i++) {
      peaks[i] = binary.charCodeAt(i) / 255;
    }
    decodedPeaksCache.set(encoded, peaks);
    return peaks;
  } catch {
    return [];
  }
};

/** Bars in the small waveform that travels with the track listing */
export const WAVE_BARS = 48;

/**
 * Shrink encoded peaks to `buckets` bars for a small waveform. Mastered tracks
 * sit near full scale throughout, so the bars are stretched to span 0..1 —
 * otherwise every thumbnail would be a solid block.
 */
export const condensePeaks = (encoded: string, buckets: number): number[] => {
  const peaks = decodePeaks(encoded);
  if (peaks.length < buckets) return [];

  const size = peaks.length / buckets;
  const bars = Array.from({ length: buckets }, (_, i) => {
    const slice = peaks.slice(Math.floor(i * size), Math.floor((i + 1) * size));
    return slice.reduce((sum, peak) => sum + peak, 0) / slice.length;
  });
  const quietest = Math.min(...bars);
  const range = Math.max(...bars) - quietest || 1;

  return bars.map((bar) => (bar - quietest) / range);
};

/**
 * Draw bars mirrored around the centre line as one SVG path, so a small
 * waveform costs a single element. Pair with `viewBox="0 0 {bars * 4} 32"`.
 */
export const wavePath = (bars: number[]): string =>
  bars
    .map((bar, i) => {
      const half = Math.round(2 + bar * 14);
      return `M${i * 4} ${16 - half}h3v${half * 2}h-3z`;
    })
    .join('');
