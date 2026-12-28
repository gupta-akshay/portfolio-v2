import { Suspense } from 'react';
import BlogList, { BlogListView } from './BlogList';
import PageHeader from '@/app/components/PageHeader/PageHeader';
import { getAllBlogs } from '@/lib/mdx';
import { getSiteUrl } from '@/lib/site-url';
import { blogIntro } from '@/lib/site-content';
import { createPageMetadata } from '@/lib/metadata';

const siteUrl = getSiteUrl();

export const metadata = createPageMetadata({
  title: 'Blog',
  description: blogIntro,
  socialTitle: 'Blog | Akshay Gupta',
  path: '/blog',
  imageAlt: 'Akshay Gupta Blog - Engineering, Architecture, and Performance',
});

export default async function Blog() {
  const posts = await getAllBlogs();

  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'Blog',
    name: 'Akshay Gupta Blog',
    url: `${siteUrl}/blog`,
    description: blogIntro,
    author: {
      '@type': 'Person',
      '@id': `${siteUrl}/#person`,
      name: 'Akshay Gupta',
      url: siteUrl,
    },
    blogPost: posts.map((post) => ({
      '@type': 'BlogPosting',
      headline: post.metadata.title,
      url: `${siteUrl}/blog/${post.slug}`,
      description: post.metadata.excerpt ?? post.metadata.title,
      image: new URL(post.metadata.coverImage, siteUrl).toString(),
      datePublished: post.metadata.publishedAt,
      dateModified: post.metadata.modifiedAt ?? post.metadata.publishedAt,
      keywords: post.metadata.categories,
      articleSection: post.metadata.categories[0],
      author: {
        '@type': 'Person',
        '@id': `${siteUrl}/#person`,
        name: post.metadata.author.name,
        url: `${siteUrl}/about`,
      },
      mainEntityOfPage: {
        '@type': 'WebPage',
        '@id': `${siteUrl}/blog/${post.slug}`,
      },
    })),
  };

  return (
    <section id='blog' className='section'>
      <script
        type='application/ld+json'
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <div className='container'>
        <PageHeader title='Writing'>
          <p>{blogIntro}</p>
        </PageHeader>
        <Suspense fallback={<BlogListView posts={posts} />}>
          <BlogList posts={posts} />
        </Suspense>
      </div>
    </section>
  );
}
