import { ViewTransition } from 'react';
import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import Image from 'next/image';
import Letters from '@/app/components/Letters/Letters';
import BlogTileMDX from '@/app/components/BlogTileMDX/BlogTileMDX';
import EmojiReactions from '@/app/components/EmojiReactions/EmojiReactions';
import ReadingProgressBar from '@/app/components/ReadingProgressBar/ReadingProgressBar';
import MermaidRenderer from '@/app/components/MermaidRenderer/MermaidRenderer';
import TableOfContentsMDX from './TableOfContentsMDX';
import { getBlogBySlug, getAllBlogs, getBlogHeadings } from '@/lib/mdx';
import { getSiteUrl } from '@/lib/site-url';
import { formatDate } from '@/app/utils/helpers/format';
import { logger } from '@/app/utils/logger';
import BlogViewTracker from './BlogViewTracker';

import styles from '../../styles/sections/blogSection.module.scss';

interface SingleBlogPageProps {
  params: Promise<{ slug: string }>;
}

// Generate static paths for published blog posts only (excludes drafts in production)
export async function generateStaticParams() {
  const posts = await getAllBlogs();
  return posts.map((post) => ({ slug: post.slug }));
}

// Don't allow dynamic params - only pre-rendered slugs
export const dynamicParams = false;

const SingleBlogPage = async ({ params }: SingleBlogPageProps) => {
  const { slug } = await params;

  // Import the MDX file dynamically
  let Post;

  try {
    const mdxModule = await import(`@/content/blog/${slug}.mdx`);
    Post = mdxModule.default;
  } catch {
    notFound();
  }

  const post = await getBlogBySlug(slug);

  if (!post) {
    notFound();
  }

  if (process.env.NODE_ENV === 'production' && post.metadata.draft === true) {
    notFound();
  }

  const metadata = post.metadata;
  const readingTime = post.readingTime;
  const headings = getBlogHeadings(slug);
  const siteUrl = getSiteUrl();
  const modifiedAt = metadata.modifiedAt ?? metadata.publishedAt;
  const ogImageUrl = `${siteUrl}/blog/${slug}/opengraph-image/og-image`;

  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'BlogPosting',
    headline: metadata.title,
    description: metadata.excerpt || metadata.title,
    image: ogImageUrl,
    datePublished: metadata.publishedAt,
    dateModified: modifiedAt,
    keywords: metadata.categories,
    articleSection: metadata.categories[0],
    author: {
      '@type': 'Person',
      '@id': `${siteUrl}/#person`,
      name: metadata.author.name,
      url: `${siteUrl}/about`,
    },
    publisher: {
      '@type': 'Person',
      '@id': `${siteUrl}/#person`,
      name: metadata.author.name,
      url: `${siteUrl}/about`,
    },
    mainEntityOfPage: {
      '@type': 'WebPage',
      '@id': `${siteUrl}/blog/${slug}`,
    },
  };

  // Most shared topics first; the sort is stable, so ties stay newest-first
  const sharedTopics = (categories: string[]) =>
    categories.filter((c) => metadata.categories.includes(c)).length;
  const related = (await getAllBlogs())
    .filter((other) => other.slug !== slug)
    .sort(
      (a, b) =>
        sharedTopics(b.metadata.categories) -
        sharedTopics(a.metadata.categories)
    )
    .slice(0, 3);

  return (
    <>
      <BlogViewTracker slug={slug} />
      <ReadingProgressBar />
      <MermaidRenderer />
      <script
        type='application/ld+json'
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <article id={slug} className={styles.singleBlog}>
        <header className={`container ${styles.articleTitle}`}>
          <Link href='/blog' className={styles.back}>
            ← All posts
          </Link>
          <h1 aria-label={metadata.title}>
            <Letters>{metadata.title}</Letters>
          </h1>
          <div className={styles.byline}>
            <div className={styles.author}>
              <Image
                src={metadata.author.avatar}
                alt=''
                width={46}
                height={46}
              />
              <div>
                <strong>{metadata.author.name}</strong>
                <time dateTime={metadata.publishedAt}>
                  {formatDate(metadata.publishedAt)}
                </time>{' '}
                · {readingTime}
              </div>
            </div>
            <div className={styles.hashtags}>
              {metadata.categories.map((category) => (
                <Link
                  key={category}
                  href={`/blog?tag=${encodeURIComponent(category)}`}
                >
                  {category}
                </Link>
              ))}
            </div>
          </div>
        </header>

        <div className='container'>
          <ViewTransition name={`cover-${slug}`} share='auto' default='none'>
            <div className={`${styles.blogFeatureImg} lean`}>
              <Image
                src={metadata.coverImage}
                alt={metadata.coverImageAlt}
                width={1792}
                height={1024}
                sizes='(max-width: 1288px) 100vw, 1240px'
                loading='eager'
                fetchPriority='high'
              />
            </div>
          </ViewTransition>
        </div>

        <div className={`container ${styles.layout}`}>
          <TableOfContentsMDX headings={headings} />
          <div className={styles.articleContent}>
            <Post />
            <EmojiReactions blogSlug={slug} />
          </div>
        </div>
      </article>

      <section className={`container ${styles.related}`}>
        <div className='section-title'>
          <h2>Keep reading</h2>
          <Link href='/blog'>All posts →</Link>
        </div>
        <div className={styles.postGrid}>
          {related.map((other) => (
            <BlogTileMDX key={other.slug} blog={other} />
          ))}
        </div>
      </section>
    </>
  );
};

export async function generateMetadata({
  params,
}: SingleBlogPageProps): Promise<Metadata> {
  const siteUrl = getSiteUrl();

  try {
    const { slug } = await params;
    const post = await getBlogBySlug(slug);

    if (!post) {
      return {
        title: 'Post Not Found',
        description: `The blog post you're looking for does not exist`,
        metadataBase: new URL(siteUrl),
      };
    }

    const { metadata } = post;
    const description = metadata.excerpt || metadata.title;
    const modifiedAt = metadata.modifiedAt ?? metadata.publishedAt;

    return {
      title: metadata.title,
      description,
      metadataBase: new URL(siteUrl),
      openGraph: {
        type: 'article',
        title: metadata.title,
        description,
        url: `${siteUrl}/blog/${slug}`,
        siteName: 'Akshay Gupta',
        locale: 'en_US',
        publishedTime: metadata.publishedAt,
        modifiedTime: modifiedAt,
        authors: [`${siteUrl}/about`],
        section: metadata.categories[0],
        tags: metadata.categories,
      },
      twitter: {
        card: 'summary_large_image',
        title: metadata.title,
        description,
        creator: '@ashay_music',
      },
      alternates: {
        canonical: `${siteUrl}/blog/${slug}`,
      },
    };
  } catch (error) {
    logger.error('Error generating metadata:', error);
    return {
      title: 'Error',
      description: 'An error occurred while loading this blog post',
      metadataBase: new URL(siteUrl),
    };
  }
}

export default SingleBlogPage;
