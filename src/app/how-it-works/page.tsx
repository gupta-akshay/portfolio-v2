import Image from 'next/image';
import Link from 'next/link';
import PageHeader from '@/app/components/PageHeader/PageHeader';
import { createPageMetadata } from '@/lib/metadata';
import { howItWorksContent } from '@/lib/site-content';

import styles from '../styles/sections/howItWorks.module.scss';

const { heading, intro, repository, figures, parts } = howItWorksContent;

export const metadata = createPageMetadata({
  title: heading,
  description:
    'What runs behind akshaygupta.live: interactive figures checked against real databases, a background that reacts to you, and the source for all of it.',
  socialTitle: `${heading} | Akshay Gupta`,
  path: '/how-it-works',
  imageAlt: heading,
});

export default function HowItWorks() {
  return (
    <section className='section'>
      <div className='container'>
        <PageHeader title={heading}>
          <p>{intro}</p>
          <p>
            <a href={repository} target='_blank' rel='noopener noreferrer'>
              All of the code is public
            </a>
            .
          </p>
        </PageHeader>

        <div className={styles.grid}>
          <article className={`slab pop ${styles.card} ${styles.figures}`}>
            <h2>{figures.title}</h2>
            <p>{figures.text}</p>
            <div className={styles.previews}>
              {figures.posts.map(({ slug, label }) => (
                <Link key={slug} href={`/blog/${slug}`}>
                  <Image
                    src={`/blog/${slug}/opengraph-image/og-image`}
                    alt=''
                    width={1200}
                    height={630}
                    sizes='(max-width: 767px) 90vw, 560px'
                  />
                  {label} →
                </Link>
              ))}
            </div>
          </article>

          {parts.map(({ title, text, see, source }) => (
            <article key={title} className={`slab pop lean ${styles.card}`}>
              <h2>{title}</h2>
              <p>{text}</p>
              <div className={styles.links}>
                {/* One of these pages is missing on purpose, so no prefetch */}
                {see && (
                  <Link href={see.href} prefetch={false}>
                    {see.label}
                  </Link>
                )}
                <a
                  href={source}
                  target='_blank'
                  rel='noopener noreferrer'
                  aria-label={`Source: ${title}`}
                >
                  Source
                </a>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
