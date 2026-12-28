import { Suspense } from 'react';
import PageHeader from '@/app/components/PageHeader/PageHeader';
import MusicSkeleton from '@/app/music/components/MusicSkeleton';
import MusicTracks from '@/app/music/components/MusicTracks';
import { getSiteUrl } from '@/lib/site-url';
import { musicContent } from '@/lib/site-content';
import { createPageMetadata } from '@/lib/metadata';
import { getAudioFilesList } from '@/app/utils/aws';

const siteUrl = getSiteUrl();
const musicDescription = musicContent.paragraphs.join(' ');

export const dynamic = 'force-dynamic';

export const metadata = createPageMetadata({
  title: 'My Music',
  description: musicDescription,
  socialTitle: 'My Music | Akshay Gupta',
  path: '/music',
  imageAlt: 'Akshay Gupta Music - Original productions and electronic remixes',
  type: 'music.playlist',
});

async function TrackList() {
  const tracks = await getAudioFilesList().catch(() => null);

  return tracks ? (
    <MusicTracks tracks={tracks} />
  ) : (
    <p className='slab' role='alert'>
      The track list could not be loaded. Reload the page to try again, or
      listen on <a href='https://soundcloud.com/dj_ashay'>SoundCloud</a>.
    </p>
  );
}

export default function Music() {
  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'MusicPlaylist',
    name: 'Akshay Gupta Music Collection',
    description: musicDescription,
    url: `${siteUrl}/music`,
    mainEntityOfPage: {
      '@type': 'WebPage',
      '@id': `${siteUrl}/music`,
    },
    creator: {
      '@type': 'Person',
      '@id': `${siteUrl}/#person`,
      name: 'Akshay Gupta',
      url: siteUrl,
    },
  };

  return (
    <>
      <script
        type='application/ld+json'
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <section className='section'>
        <div className='container'>
          <PageHeader title='Music'>
            {musicContent.paragraphs.map((paragraph) => (
              <p key={paragraph}>{paragraph}</p>
            ))}
          </PageHeader>
          <Suspense fallback={<MusicSkeleton />}>
            <TrackList />
          </Suspense>
        </div>
      </section>
    </>
  );
}
