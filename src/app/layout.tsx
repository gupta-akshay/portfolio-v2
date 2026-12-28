import { Metadata } from 'next';
import { SpeedInsights } from '@vercel/speed-insights/next';
import { Analytics } from '@vercel/analytics/next';
import { spaceGrotesk, spaceMono } from './fonts';
import { ThemeProvider } from './context/ThemeContext';
import PointerEffects from './components/PointerEffects/PointerEffects';
import SiteNav from './components/SiteNav/SiteNav';
import SiteFooter from './components/SiteFooter/SiteFooter';
import Metrics from './metrics';
import { getSiteUrl } from '@/lib/site-url';
import { getYearsOfExperience } from './utils/helpers/format';

import './styles/globals.scss';

const siteUrl = getSiteUrl();
const siteTitle = 'Akshay Gupta | Senior Staff Engineer';
const experienceDesc = `Senior Staff Engineer at PeopleGrove with over ${getYearsOfExperience()} years of experience in web development.`;

export const viewport = {
  width: 'device-width',
  initialScale: 1,
  maximumScale: 5,
};

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: siteTitle,
    template: '%s | Akshay Gupta',
  },
  description: experienceDesc,
  keywords: [
    'web development',
    'full-stack developer',
    'akshay gupta',
    'portfolio',
    'senior staff engineer',
    'javascript',
    'react',
    'next.js',
  ],
  openGraph: {
    type: 'website',
    siteName: 'Akshay Gupta',
    title: siteTitle,
    description: experienceDesc,
    url: siteUrl,
    locale: 'en_US',
    images: [
      {
        url: '/opengraph-image',
        width: 1200,
        height: 630,
        alt: 'Akshay Gupta - Senior Staff Engineer at PeopleGrove',
        type: 'image/png',
      },
    ],
  },
  twitter: {
    card: 'summary_large_image',
    creator: '@ashay_music',
    title: siteTitle,
    description: experienceDesc,
    images: ['/opengraph-image'],
  },
  verification: {
    google: 'rcbqH3Qckh-CLqTHJHg3ze_tDDYoEMWKxrS4qWy1Bb0',
  },
  robots: {
    index: true,
    follow: true,
  },
  alternates: {
    canonical: siteUrl,
    types: {
      'application/rss+xml': `${siteUrl}/feed.xml`,
    },
  },
};

const themeInitScript = `try{var t=localStorage.getItem('theme');if(t==='theme-light'){document.documentElement.classList.add('theme-light');if(document.body)document.body.classList.add('theme-light')}}catch(e){}`;

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    // themeInitScript adds `theme-light` to <html>/<body> before hydration to
    // avoid a flash of the wrong theme, so React must tolerate the difference.
    <html lang='en' data-scroll-behavior='smooth' suppressHydrationWarning>
      <body
        className={`${spaceGrotesk.variable} ${spaceMono.variable}`}
        suppressHydrationWarning
      >
        <script dangerouslySetInnerHTML={{ __html: themeInitScript }} />
        <a href='#main-content' className='skip-link'>
          Skip to main content
        </a>
        <PointerEffects />
        <ThemeProvider>
          <SiteNav />
          <main id='main-content' tabIndex={-1}>
            {children}
          </main>
          <SiteFooter />
        </ThemeProvider>
        <Metrics />
        <SpeedInsights />
        <Analytics />
      </body>
    </html>
  );
}
