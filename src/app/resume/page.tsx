import Link from 'next/link';
import Icon from '@/app/components/Icon/Icon';
import PageHeader from '@/app/components/PageHeader/PageHeader';
import { resumeData } from './data';
import { getSiteUrl } from '@/lib/site-url';
import { getYearsOfExperience } from '@/app/utils/helpers/format';
import { createPageMetadata } from '@/lib/metadata';

import styles from '@/app/styles/sections/resumeSection.module.scss';

const siteUrl = getSiteUrl();
const resumeDescription = `Resume of Akshay Gupta — Senior Staff Engineer with ${getYearsOfExperience()}+ years building scalable backend, platform, and AI-enabled systems on GCP.`;

export const metadata = createPageMetadata({
  title: 'Resume',
  description: resumeDescription,
  socialTitle: 'Resume | Akshay Gupta',
  path: '/resume',
  imageAlt: 'Resume — Akshay Gupta, Senior Staff Engineer',
  type: 'profile',
});

function formatYearMonth(ym: string): string {
  const [year, month] = ym.split('-');
  return new Date(Number(year), Number(month) - 1, 1).toLocaleString('en-US', {
    month: 'short',
    year: 'numeric',
  });
}

// Recruiters scan for results, so the measured ones stand out in the text
const FIGURE = /(~?\d[\d.]*(?:%|\+| million| MB| seconds| milliseconds))/;

function Bullet({ text }: { text: string }) {
  return (
    <li>
      {text
        .split(FIGURE)
        .map((part, i) => (i % 2 ? <strong key={i}>{part}</strong> : part))}
    </li>
  );
}

export default function Resume() {
  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'Person',
    '@id': `${siteUrl}/#person`,
    name: resumeData.name,
    jobTitle: resumeData.headline,
    url: siteUrl,
    email: resumeData.email,
    address: {
      '@type': 'PostalAddress',
      addressLocality: 'Mumbai',
      addressCountry: 'IN',
    },
    worksFor: {
      '@type': 'Organization',
      name: 'PeopleGrove',
      url: 'https://www.peoplegrove.com',
    },
    sameAs: [
      'https://github.com/gupta-akshay',
      'https://linkedin.com/in/akshayguptaujn',
      'https://twitter.com/ashay_music',
    ],
    description: resumeDescription,
    alumniOf: {
      '@type': 'EducationalOrganization',
      name: 'Rajiv Gandhi Proudyogiki Vishwavidyalaya',
    },
  };

  return (
    <>
      <script
        type='application/ld+json'
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <section id='resume' className={`section ${styles.resume}`}>
        <div className='container'>
          <PageHeader title={resumeData.name}>
            <p className={styles.headline}>{resumeData.headline}</p>
            <div className={styles.contact}>
              <span>{resumeData.location}</span>
              <a href={`mailto:${resumeData.email}`}>{resumeData.email}</a>
              <Link href='/'>{resumeData.website.replace('https://', '')}</Link>
              <a href={resumeData.linkedin}>LinkedIn</a>
              <a href={resumeData.github}>GitHub</a>
            </div>
            <a
              className={`px-btn px-btn-theme ${styles.download}`}
              href='/assets/Akshay_Gupta_CV.pdf'
              download
            >
              <Icon name='file-arrow-down' />
              Download PDF
            </a>
          </PageHeader>

          <div className={styles.section}>
            <h2>Summary</h2>
            <p className={styles.summary}>{resumeData.summary}</p>
          </div>

          <div className={styles.section}>
            <h2>Skills</h2>
            <dl className={styles.skills}>
              {resumeData.skills.map((skill) => (
                <div key={skill.label}>
                  <dt>{skill.label}</dt>
                  <dd>{skill.details}</dd>
                </div>
              ))}
            </dl>
          </div>

          <div className={styles.section}>
            <h2>Experience</h2>
            <div>
              {resumeData.experience.map((company) => (
                <div key={company.company} className={styles.company}>
                  <div className={styles.companyHeader}>
                    <h3>{company.company}</h3>
                    <span>{company.location}</span>
                  </div>
                  {company.summary && (
                    <p className={styles.companySummary}>{company.summary}</p>
                  )}
                  {company.roles.map((role) => (
                    <div key={role.position} className={styles.role}>
                      <div className={styles.row}>
                        <h4>{role.position}</h4>
                        <span className={styles.dates}>
                          {formatYearMonth(role.startDate)} –{' '}
                          {role.endDate === 'present'
                            ? 'Present'
                            : formatYearMonth(role.endDate)}
                        </span>
                      </div>
                      {role.location && <p>{role.location}</p>}
                      <ul>
                        {role.bullets.map((bullet) => (
                          <Bullet key={bullet} text={bullet} />
                        ))}
                      </ul>
                    </div>
                  ))}
                </div>
              ))}
            </div>
          </div>

          <div className={styles.section}>
            <h2>Education</h2>
            <div>
              {resumeData.education.map((edu) => (
                <div key={edu.institution}>
                  <div className={styles.row}>
                    <h3>{edu.institution}</h3>
                    <span className={styles.dates}>{edu.date}</span>
                  </div>
                  <p>
                    {edu.degree} in {edu.area}, {edu.location}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
