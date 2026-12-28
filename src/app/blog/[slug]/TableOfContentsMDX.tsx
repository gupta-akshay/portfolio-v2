'use client';

import React, { useState, useEffect, useRef } from 'react';
import { TOCHeading } from '@/lib/mdx/types';

import styles from './TableOfContents.module.scss';

interface TOCItem extends TOCHeading {
  children?: TOCItem[];
}

const MIN_HEADINGS = 3;

const buildNestedTOC = (headings: TOCHeading[]): TOCItem[] => {
  const result: TOCItem[] = [];
  const stack: TOCItem[] = [];

  headings.forEach((heading) => {
    while (stack.length > 0) {
      const lastItem = stack[stack.length - 1];
      if (lastItem && lastItem.level >= heading.level) {
        stack.pop();
      } else {
        break;
      }
    }

    const newItem: TOCItem = { ...heading, children: [] };

    if (stack.length === 0) {
      result.push(newItem);
    } else {
      const parent = stack[stack.length - 1];
      if (parent) {
        if (!parent.children) parent.children = [];
        parent.children.push(newItem);
      }
    }

    stack.push(newItem);
  });

  return result;
};

const TOCList: React.FC<{ items: TOCItem[]; activeId: string }> = ({
  items,
  activeId,
}) => {
  if (items.length === 0) return null;

  return (
    <ul className={styles.list}>
      {items.map((item) => (
        <li key={item.id}>
          <a
            href={`#${item.id}`}
            className={styles.link}
            aria-current={activeId === item.id ? 'location' : undefined}
          >
            {item.text}
          </a>
          {item.children && item.children.length > 0 && (
            <TOCList items={item.children} activeId={activeId} />
          )}
        </li>
      ))}
    </ul>
  );
};

const TableOfContentsMDX = ({ headings }: { headings: TOCHeading[] }) => {
  const [activeId, setActiveId] = useState<string>('');
  const detailsRef = useRef<HTMLDetailsElement>(null);
  const tocNavRef = useRef<HTMLElement>(null);

  const nestedHeadings = buildNestedTOC(headings);

  useEffect(() => {
    if (headings.length < MIN_HEADINGS) return;

    let observer: IntersectionObserver | null = null;

    // Headings are server-rendered so they exist immediately, but give the
    // browser one frame to paint before observing.
    const frameId = requestAnimationFrame(() => {
      const headingElements = headings
        .map((heading) => document.getElementById(heading.id))
        .filter((element): element is HTMLElement => element !== null);
      if (headingElements.length === 0) return;

      // Fires when a heading enters or leaves the band below the nav. The first
      // one in the band is current, or else the last one scrolled past.
      observer = new IntersectionObserver(
        () => {
          const tops = headingElements.map(
            (element) => element.getBoundingClientRect().top
          );
          const past = tops.findLastIndex((top) => top < 80);
          const next = tops[past + 1];
          const isNextInBand =
            next !== undefined && next <= window.innerHeight * 0.2;
          setActiveId(
            headingElements[isNextInBand ? past + 1 : past]?.id ?? ''
          );
        },
        { rootMargin: '-80px 0px -80% 0px' }
      );

      headingElements.forEach((el) => observer!.observe(el));
    });

    return () => {
      cancelAnimationFrame(frameId);
      observer?.disconnect();
    };
  }, [headings]);

  useEffect(() => {
    if (!activeId) return;

    const nav = tocNavRef.current;
    const activeLink = nav?.querySelector<HTMLElement>(
      '[aria-current="location"]'
    );

    if (!nav || !activeLink) return;

    const navRect = nav.getBoundingClientRect();
    const activeLinkRect = activeLink.getBoundingClientRect();
    const scrollPadding = 8;
    let scrollDelta = 0;

    if (activeLinkRect.top < navRect.top + scrollPadding) {
      scrollDelta = activeLinkRect.top - navRect.top - scrollPadding;
    } else if (activeLinkRect.bottom > navRect.bottom - scrollPadding) {
      scrollDelta = activeLinkRect.bottom - navRect.bottom + scrollPadding;
    }

    if (scrollDelta !== 0) {
      nav.scrollBy({
        top: scrollDelta,
        behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches
          ? 'auto'
          : 'smooth',
      });
    }
  }, [activeId]);

  // Beside the article there is room to start open; above it, on a small
  // screen, an open list would push the first paragraph off the page.
  useEffect(() => {
    if (window.matchMedia('(min-width: 1100px)').matches) {
      detailsRef.current?.setAttribute('open', '');
    }
  }, []);

  if (headings.length < MIN_HEADINGS) return null;

  return (
    <aside className={styles.toc}>
      <details ref={detailsRef}>
        <summary>On this page</summary>
        <nav
          ref={tocNavRef}
          className={styles.nav}
          aria-label='Table of contents'
        >
          <TOCList items={nestedHeadings} activeId={activeId} />
        </nav>
      </details>
    </aside>
  );
};

export default TableOfContentsMDX;
