import Image from 'next/image';
import Link from 'next/link';
import Letters from '@/app/components/Letters/Letters';
import BlogTileMDX from '@/app/components/BlogTileMDX/BlogTileMDX';
import HeroWave from '@/app/components/HeroWave/HeroWave';
import Icon from '@/app/components/Icon/Icon';
import SelectedWork from '@/app/components/SelectedWork/SelectedWork';
import { getAllBlogs } from '@/lib/mdx';
import { getSiteUrl } from '@/lib/site-url';
import { contactContent, homeContent } from '@/lib/site-content';
import { getYearsOfExperience } from '@/app/utils/helpers/format';
import { skillsData } from '@/app/utils/data/skills';

import styles from './styles/sections/homeBanner.module.scss';

export default async function Home() {
  const latestPosts = (await getAllBlogs()).slice(0, 3);
  const siteUrl = getSiteUrl();
  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'Person',
    '@id': `${siteUrl}/#person`,
    name: 'Akshay Gupta',
    jobTitle: 'Senior Staff Engineer',
    worksFor: {
      '@type': 'Organization',
      name: 'PeopleGrove',
      url: 'https://www.peoplegrove.com',
    },
    url: siteUrl,
    image: `${siteUrl}/images/home-banner.webp`,
    description: `Senior Staff Engineer at PeopleGrove with over ${getYearsOfExperience()} years of experience in web development.`,
    sameAs: [
      'https://github.com/gupta-akshay',
      'https://linkedin.com/in/akshayguptaujn',
      'https://twitter.com/ashay_music',
    ],
    knowsAbout: [
      'Web Development',
      'JavaScript',
      'React',
      'Node.js',
      'TypeScript',
      'Next.js',
      'Postgres',
      'ElasticSearch',
      'Redis',
      'RabbitMQ',
      'Google Cloud Platform',
    ],
  };

  return (
    <>
      <script
        type='application/ld+json'
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <section id='home' className={styles.hero}>
        <div className={`container ${styles.grid}`}>
          <div className={styles.copy}>
            <p className={styles.badge}>
              {homeContent.role} · {homeContent.employer.name}
            </p>
            <h1 className={styles.title} aria-label='Akshay Gupta'>
              <span>
                <Letters>Akshay</Letters>
              </span>{' '}
              <span>
                <Letters>Gupta</Letters>
                <i aria-hidden='true'>.</i>
              </span>
            </h1>
            <p className={styles.lead}>{homeContent.lead}.</p>
            <p className={styles.desc}>
              I lead full-stack initiatives at{' '}
              <a
                href={homeContent.employer.url}
                target='_blank'
                rel='noopener noreferrer'
              >
                {homeContent.employer.name}
              </a>
              , {homeContent.intro}
            </p>
            <div className={styles.actions}>
              <Link className='px-btn px-btn-theme' href='/resume'>
                View resume
              </Link>
              <Link className='px-btn' href='/contact'>
                Get in touch
              </Link>
            </div>
          </div>

          <figure className={`${styles.portrait} lean`}>
            <Image
              src='/images/home-banner.webp'
              alt='Akshay Gupta - Senior Staff Engineer at PeopleGrove'
              width={600}
              height={600}
              priority
              fetchPriority='high'
              sizes='(max-width: 900px) 420px, (max-width: 1200px) 40vw, 480px'
            />
            <figcaption>
              <span>{contactContent.location.split(',')[0]}</span>
              <span>{getYearsOfExperience()}+ years shipping</span>
            </figcaption>
          </figure>
        </div>

        <HeroWave />
      </section>

      <SelectedWork />

      <section className={styles.ribbon} aria-label='Technologies I work with'>
        <ul className={styles.ribbonTrack}>
          {skillsData.map((skill) => (
            <li key={skill.name}>
              <Icon name={skill.icon} />
              {skill.name}
            </li>
          ))}
        </ul>
      </section>

      <section className={`container ${styles.writing}`}>
        <div className='section-title'>
          <h2>Latest writing</h2>
          <Link href='/blog'>All posts →</Link>
        </div>
        <div className={styles.posts}>
          {latestPosts.map((post) => (
            <BlogTileMDX key={post.slug} blog={post} />
          ))}
        </div>
      </section>
    </>
  );
}
