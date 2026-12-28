import type { MDXComponents } from 'mdx/types';
import Link from 'next/link';
import { ComponentPropsWithoutRef } from 'react';
import CopyButton from '@/app/components/CopyButton/CopyButton';

// Code blocks get a language label, a copy button and keyboard-scrollable region
// semantics. Mermaid fences stay bare: MermaidRenderer replaces them outright.
function Pre({ className, ...props }: ComponentPropsWithoutRef<'pre'>) {
  const language = /language-(\w+)/.exec(className ?? '')?.[1];
  if (!language || language === 'mermaid') {
    return <pre className={className} {...props} />;
  }

  return (
    <div className='code-block'>
      <div className='code-block-bar'>
        <span>{language}</span>
        <CopyButton />
      </div>
      <pre
        className={className}
        tabIndex={0}
        role='region'
        aria-label={`Code snippet, ${language}`}
        {...props}
      />
    </div>
  );
}

// Custom link component
function CustomLink({
  href,
  children,
  className,
  ...props
}: ComponentPropsWithoutRef<'a'> & { href?: string }) {
  if (!href) return <span className={className}>{children}</span>;

  // Internal links
  if (href.startsWith('/') || href.startsWith('#')) {
    return (
      <Link href={href} className={className}>
        {children}
      </Link>
    );
  }

  // External links
  return (
    <a
      href={href}
      target='_blank'
      rel='noopener noreferrer'
      className={className}
      {...props}
    >
      {children}
    </a>
  );
}

// Custom image component for MDX
// Handles markdown images that don't have width/height
function CustomImage({
  src,
  alt,
  ...props
}: React.ImgHTMLAttributes<HTMLImageElement>) {
  if (!src) return null;

  // For images without dimensions (from markdown syntax), use native img
  // This allows responsive images without requiring explicit dimensions
  return (
    // oxlint-disable-next-line nextjs/no-img-element
    <img
      src={src}
      alt={alt || ''}
      loading='lazy'
      decoding='async'
      style={{ maxWidth: '100%', height: 'auto' }}
      {...props}
    />
  );
}

const components: MDXComponents = {
  pre: Pre,
  a: CustomLink,
  img: CustomImage,
};

export function useMDXComponents(
  baseComponents?: MDXComponents
): MDXComponents {
  return {
    ...baseComponents,
    ...components,
  };
}
