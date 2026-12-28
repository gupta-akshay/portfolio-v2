import Link from 'next/link';
import { workContent } from '@/lib/site-content';

import styles from './SelectedWork.module.scss';

const { featured, others } = workContent;

/** Things I built that a visitor can open: a post, and source where public. */
export default function SelectedWork() {
  return (
    <section className={`container ${styles.work}`}>
      <div className='section-title'>
        <h2>Selected work</h2>
        <Link href='/resume'>Full resume →</Link>
      </div>

      <div className={styles.grid}>
        <article className={`slab pop lean ${styles.featured}`}>
          <h3>{featured.title}</h3>
          <p>{featured.text}</p>

          <div className={styles.session}>
            <p>Ask it something</p>
            {featured.sessions.map(({ question, calls }, i) => (
              <details key={question} name='postgres-mcp' open={i === 0}>
                <summary>{question}</summary>
                <ol>
                  {calls.map(({ tool, does }) => (
                    <li key={tool}>
                      <b>{tool}</b>
                      {does}
                    </li>
                  ))}
                </ol>
              </details>
            ))}
          </div>

          <div className={styles.actions}>
            <Link href={featured.post} className='px-btn px-btn-theme'>
              Read the post
            </Link>
            <a
              href={featured.source}
              className='px-btn'
              target='_blank'
              rel='noopener noreferrer'
            >
              View source
            </a>
          </div>
        </article>

        {others.map(({ title, steps, text, link }) => (
          <Link
            key={title}
            href={link.href}
            className={`slab pop lean ${styles.card}`}
          >
            <h3>{title}</h3>
            <ol>
              {steps.map((step) => (
                <li key={step}>{step}</li>
              ))}
            </ol>
            <p>{text}</p>
            <span>{link.label} →</span>
          </Link>
        ))}
      </div>
    </section>
  );
}
