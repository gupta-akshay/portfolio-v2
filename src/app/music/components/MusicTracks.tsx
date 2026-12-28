'use client';

import dynamic from 'next/dynamic';
import { Track } from '@/app/types';
import MusicSkeleton from './MusicSkeleton';

const AudioPlayer = dynamic(
  () => import('@/app/components/AudioPlayer/AudioPlayer'),
  {
    loading: () => <MusicSkeleton />,
    ssr: false,
  }
);

export default function MusicTracks({ tracks }: { tracks: Track[] }) {
  return <AudioPlayer tracks={tracks} />;
}
