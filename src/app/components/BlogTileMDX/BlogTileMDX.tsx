import { ViewTransition } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { BlogPost } from '@/lib/mdx/types';
import { formatDate } from '@/app/utils/helpers/format';

import styles from '../BlogTile/BlogTile.module.scss';

const BlogTileMDX = ({
  blog,
  featured = false,
}: {
  blog: BlogPost;
  /** Full-row lead story, loaded eagerly because it opens the page */
  featured?: boolean;
}) => {
  const { metadata, slug, readingTime } = blog;

  const blogHref = `/blog/${slug}`;

  const formattedDate = formatDate(metadata.publishedAt);

  // Cards sit in a near-fixed-width grid, so a character budget approximates
  // "as many tags as fit on one line" without measuring the DOM.
  // shortcut: char budget, swap for a ResizeObserver if tiles stop being
  // fixed-width grid cells.
  const shownTags: string[] = [];
  let budget = 26;
  for (const category of metadata.categories) {
    if (shownTags.length && category.length > budget) break;
    shownTags.push(category);
    budget -= category.length + 2;
  }
  const overflowTags = metadata.categories.length - shownTags.length;

  return (
    <article className={`${styles.card} ${featured ? styles.featured : ''}`}>
      <Link
        href={blogHref}
        className={`${styles.cardLink} lean`}
        aria-label={`Read ${metadata.title}`}
      >
        {/* Morphs into the article's cover on the way in */}
        <ViewTransition name={`cover-${slug}`} share='auto' default='none'>
          <div className={styles.cover}>
            <Image
              src={metadata.coverImage}
              alt={metadata.coverImageAlt || metadata.title}
              width={1792}
              height={1024}
              className={styles.coverImage}
              sizes={
                featured
                  ? '(max-width: 900px) 100vw, 720px'
                  : '(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 400px'
              }
              loading={featured ? 'eager' : 'lazy'}
              fetchPriority={featured ? 'high' : 'auto'}
            />
          </div>
        </ViewTransition>

        <div className={styles.body}>
          <div className={styles.meta}>
            <time dateTime={metadata.publishedAt}>{formattedDate}</time>
            <span>{readingTime}</span>
          </div>
          <h3 className={styles.title}>{metadata.title}</h3>
          {metadata.excerpt && (
            <p className={styles.excerpt}>{metadata.excerpt}</p>
          )}
          <div className={styles.tagRow} title={metadata.categories.join(', ')}>
            {shownTags.map((category) => (
              <span key={category} className={styles.tag}>
                {category}
              </span>
            ))}
            {overflowTags > 0 && (
              <span className={styles.tag}>+{overflowTags}</span>
            )}
          </div>
        </div>
      </Link>
    </article>
  );
};

export default BlogTileMDX;
