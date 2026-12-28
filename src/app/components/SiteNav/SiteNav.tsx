'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useEffect, useRef, useState } from 'react';
import Icon from '@/app/components/Icon/Icon';
import { useTheme } from '@/app/context/ThemeContext';
import styles from './SiteNav.module.scss';

const LINKS = [
  { label: 'Home', href: '/' },
  { label: 'About', href: '/about' },
  { label: 'Resume', href: '/resume' },
  { label: 'Blog', href: '/blog' },
  { label: 'Music', href: '/music' },
  { label: 'Contact', href: '/contact' },
] as const;

const isCurrent = (href: string, pathname: string) =>
  href === '/'
    ? pathname === '/'
    : pathname === href || pathname.startsWith(`${href}/`);

const SiteNav = () => {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const pathname = usePathname();
  const [lastPathname, setLastPathname] = useState(pathname);
  const { isLightMode, toggleTheme } = useTheme();
  const burgerRef = useRef<HTMLButtonElement>(null);

  // The nav outlives the page, so any navigation has to close the menu: the
  // links do it themselves, but the browser's back button does not.
  if (pathname !== lastPathname) {
    setLastPathname(pathname);
    setIsMenuOpen(false);
  }

  // Freeze the page behind the mobile menu. `overflow: hidden` on the root is
  // not enough — Chromium still scrolls it and iOS Safari ignores it outright —
  // so the body is pinned at its current offset and restored on close.
  useEffect(() => {
    if (!isMenuOpen) return;

    const { body } = document;
    const scrollY = window.scrollY;
    const openedOn = window.location.pathname;
    const previous = {
      position: body.style.position,
      top: body.style.top,
      width: body.style.width,
      overflow: body.style.overflow,
    };

    body.style.position = 'fixed';
    body.style.top = `-${scrollY}px`;
    body.style.width = '100%';
    body.style.overflow = 'hidden';

    return () => {
      body.style.position = previous.position;
      body.style.top = previous.top;
      body.style.width = previous.width;
      body.style.overflow = previous.overflow;
      // The offset belongs to the page the menu was opened on
      if (window.location.pathname === openedOn) {
        window.scrollTo({ top: scrollY, behavior: 'instant' });
      }
    };
  }, [isMenuOpen]);

  useEffect(() => {
    if (!isMenuOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key !== 'Escape') return;
      setIsMenuOpen(false);
      burgerRef.current?.focus();
    };
    // Back can also step between two places on this page
    const onHashChange = () => setIsMenuOpen(false);
    document.addEventListener('keydown', onKeyDown);
    window.addEventListener('hashchange', onHashChange);
    return () => {
      document.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('hashchange', onHashChange);
    };
  }, [isMenuOpen]);

  // The menu is only reachable below 820px; closing it on the way past that
  // breakpoint stops the scroll lock outliving the menu itself.
  useEffect(() => {
    if (!isMenuOpen) return;
    const query = window.matchMedia('(min-width: 821px)');
    const onChange = () => {
      if (query.matches) setIsMenuOpen(false);
    };
    query.addEventListener('change', onChange);
    return () => query.removeEventListener('change', onChange);
  }, [isMenuOpen]);

  const themeLabel = isLightMode
    ? 'Switch to dark mode'
    : 'Switch to light mode';

  return (
    <nav className={`site-nav ${styles.nav}`} aria-label='Main'>
      <div className={styles.inner}>
        <Link
          href='/'
          className={styles.brand}
          onClick={() => setIsMenuOpen(false)}
        >
          <span className={styles.brandDot} aria-hidden='true' />
          <span>Akshay Gupta</span>
        </Link>

        <div className={styles.desktopLinks}>
          {LINKS.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              className={styles.link}
              data-active={isCurrent(link.href, pathname) || undefined}
              aria-current={isCurrent(link.href, pathname) ? 'page' : undefined}
            >
              {link.label}
            </Link>
          ))}
          <span className={styles.slab} aria-hidden='true' />

          <button
            type='button'
            className={`${styles.themeToggle} flood`}
            onClick={toggleTheme}
            title={themeLabel}
            aria-label={themeLabel}
          >
            <Icon name={isLightMode ? 'moon' : 'sun'} />
          </button>
        </div>

        <button
          ref={burgerRef}
          type='button'
          className={styles.burger}
          onClick={() => setIsMenuOpen((open) => !open)}
          aria-label={isMenuOpen ? 'Close menu' : 'Open menu'}
          aria-expanded={isMenuOpen}
          aria-controls='site-nav-menu'
        >
          <Icon name={isMenuOpen ? 'times' : 'bars'} />
        </button>
      </div>

      {isMenuOpen && (
        <button
          type='button'
          className={styles.backdrop}
          onClick={() => setIsMenuOpen(false)}
          aria-label='Close menu'
          tabIndex={-1}
        />
      )}

      {isMenuOpen && (
        <div className={styles.mobileMenu} id='site-nav-menu'>
          {LINKS.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              className={styles.mobileLink}
              data-active={isCurrent(link.href, pathname) || undefined}
              aria-current={isCurrent(link.href, pathname) ? 'page' : undefined}
              onClick={() => setIsMenuOpen(false)}
            >
              {link.label}
            </Link>
          ))}

          <button
            type='button'
            className={styles.mobileThemeToggle}
            onClick={toggleTheme}
            aria-label={themeLabel}
          >
            <Icon name={isLightMode ? 'moon' : 'sun'} />
            {themeLabel}
          </button>
        </div>
      )}
    </nav>
  );
};

export default SiteNav;
