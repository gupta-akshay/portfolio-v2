import Link from 'next/link';
import Letters from '@/app/components/Letters/Letters';
import SocialBar from '@/app/components/SocialBar/SocialBar';
import { contactContent } from '@/lib/site-content';

import styles from './SiteFooter.module.scss';

export default function SiteFooter() {
  return (
    <footer className={styles.footer}>
      {/* Hidden by CSS on /contact, where it would only repeat the page */}
      <div className={styles.cta}>
        <div className={`container ${styles.ctaInner}`}>
          <h2 className={styles.ctaTitle} aria-label={contactContent.heading}>
            <Letters>{`${contactContent.heading}.`}</Letters>
          </h2>
          <div className={styles.ctaBody}>
            <p>{contactContent.intro}</p>
            <Link href='/contact' className='px-btn'>
              Get in touch
            </Link>
          </div>
        </div>
      </div>

      <div className={`container ${styles.base}`}>
        <SocialBar />
        <p className={styles.meta}>
          <span>{contactContent.location}</span>
          <a href={`mailto:${contactContent.emails[0]}`}>
            {contactContent.emails[0]}
          </a>
          <Link href='/how-it-works'>How this site works</Link>
          {/* oxlint-disable-next-line next/no-html-link-for-pages -- a feed, not a page */}
          <a href='/feed.xml'>RSS</a>
        </p>
      </div>
    </footer>
  );
}
