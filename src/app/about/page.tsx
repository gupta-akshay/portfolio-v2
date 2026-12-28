import Link from 'next/link';
import PageHeader from '@/app/components/PageHeader/PageHeader';
import Skills from '@/app/components/Skills/Skills';
import Experience from '@/app/components/Experience/Experience';
import GitHubCalendar from '@/app/components/GitHubCalendar/GitHubCalendarLazy';
import { getSiteUrl } from '@/lib/site-url';
import { aboutContent } from '@/lib/site-content';
import { getYearsOfExperience } from '@/app/utils/helpers/format';
import { createPageMetadata } from '@/lib/metadata';

import styles from '../styles/sections/aboutSection.module.scss';

const siteUrl = getSiteUrl();
const aboutDescription =
  'Learn about my work as a Senior Staff Engineer at PeopleGrove, including my engineering experience, skills, and product-focused approach.';

export const metadata = createPageMetadata({
  title: 'About',
  description: aboutDescription,
  socialTitle: 'About Akshay Gupta | Senior Staff Engineer',
  path: '/about',
  imageAlt: 'About Akshay Gupta - My Journey, Skills & Experience',
  type: 'profile',
});

export default function About() {
  const yearsOfExperience = getYearsOfExperience();

  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'AboutPage',
    name: 'About Akshay Gupta',
    description: aboutDescription,
    mainEntity: {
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
      description: `Senior Staff Engineer at PeopleGrove with over ${yearsOfExperience} years of experience in web development.`,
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
      alumniOf: {
        '@type': 'EducationalOrganization',
        name: 'RGPV',
        location: 'India',
      },
    },
  };

  return (
    <>
      <script
        type='application/ld+json'
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <section id='about' className='section'>
        <div className='container'>
          <PageHeader title={aboutContent.heading}>
            {aboutContent.paragraphs.map((paragraph) => (
              <p key={paragraph}>
                {paragraph.replace('{years}', String(yearsOfExperience))}
              </p>
            ))}
          </PageHeader>

          <div className={styles.block}>
            <div className='section-title'>
              <h2>Career arrangement</h2>
              <Link href='/resume'>Full resume →</Link>
            </div>
            <Experience />
          </div>

          <div className={styles.block}>
            <div className='section-title'>
              <h2>What I work with</h2>
            </div>
            <p className={styles.sectionIntro}>{aboutContent.skillsIntro}</p>
            <Skills />
          </div>

          <div className={styles.block}>
            <GitHubCalendar username='gupta-akshay' />
          </div>

          <div className='section-title'>
            <h2>Education</h2>
          </div>
          <dl className={styles.education}>
            {aboutContent.education.map((item) => (
              <div key={item.qualification}>
                <dt>{item.dates}</dt>
                <dd>
                  <strong>{item.qualification}</strong>
                  {item.institution}
                </dd>
              </div>
            ))}
          </dl>
        </div>
      </section>
    </>
  );
}
