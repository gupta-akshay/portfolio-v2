import PageHeader from '@/app/components/PageHeader/PageHeader';
import { musicContent } from '@/lib/site-content';

// Outside the page, so it is prefetched and shows while the tracks load
export default function MusicLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <section className='section'>
      <div className='container'>
        <PageHeader title='Music'>
          {musicContent.paragraphs.map((paragraph) => (
            <p key={paragraph}>{paragraph}</p>
          ))}
        </PageHeader>
        {children}
      </div>
    </section>
  );
}
