import assert from 'node:assert/strict';
import { test } from 'node:test';

import type { Track } from '@/app/types';
import {
  adjacentIndex,
  countKinds,
  filterTracks,
  isDownloadable,
} from './trackFilter.ts';
import { condensePeaks, wavePath } from './utils.ts';

const track = (title: string, type: string, year: number): Track => ({
  id: title,
  path: title,
  title,
  type,
  year,
  artist: 'A-Shay',
});

const TRACKS = [
  track('Voice of Peace', 'Original', 2022),
  track('Akcent: Stay With Me', 'Remix 2', 2012),
  track('Party Set', 'Live Mashup', 2016),
  track('Akcent: Flipped', 'Flip', 2016),
];
const titles = (list: Track[]) => list.map(({ title }) => title);

test('free-text types are grouped, and empty groups dropped', () => {
  assert.deepEqual(countKinds(TRACKS), [
    ['Remix', 1],
    ['Mashup', 1],
    ['Original', 1],
    ['Other', 1],
  ]);
  assert.deepEqual(countKinds(TRACKS.slice(0, 1)), [['Original', 1]]);
});

test('only originals can be downloaded', () => {
  assert.deepEqual(titles(TRACKS.filter(isDownloadable)), ['Voice of Peace']);
  assert.equal(isDownloadable({ type: 'Original Mix' }), true);
  // An unlabelled file or a remix of an original is not one
  assert.equal(isDownloadable({ type: '' }), false);
  assert.equal(isDownloadable({ type: 'Original Remix' }), false);
});

test('search needs every word, in any field and any case', () => {
  assert.deepEqual(titles(filterTracks(TRACKS, ' AKCENT  2016 ', null)), [
    'Akcent: Flipped',
  ]);
  assert.deepEqual(titles(filterTracks(TRACKS, 'akcent', 'Remix')), [
    'Akcent: Stay With Me',
  ]);
  assert.equal(filterTracks(TRACKS, '  ', null).length, TRACKS.length);
});

test('next and previous stay inside the list playback started from', () => {
  const akcent = new Set(
    filterTracks(TRACKS, 'akcent', null).map(({ id }) => id)
  );
  assert.equal(adjacentIndex(TRACKS, 1, 1, akcent), 3);
  assert.equal(adjacentIndex(TRACKS, 3, -1, akcent), 1);
  assert.equal(adjacentIndex(TRACKS, 1, 1, new Set([TRACKS[1]!.id])), null);

  assert.equal(adjacentIndex(TRACKS, 1, 1, null), 2);
  assert.equal(adjacentIndex(TRACKS, 3, 1, null), null);
  assert.equal(adjacentIndex(TRACKS, 0, -1, null), null);
});

test('small waveforms are stretched to full height and drawn as one path', () => {
  const peaks = btoa(String.fromCharCode(200, 200, 250, 250));
  const bars = condensePeaks(peaks, 2);
  assert.deepEqual(bars, [0, 1]);
  assert.equal(wavePath(bars), 'M0 14h3v4h-3zM4 0h3v32h-3z');
  assert.deepEqual(condensePeaks(peaks, 8), []);
});
