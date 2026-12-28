import { howItWorksContent } from '@/lib/site-content';
import { OG_SIZE, renderOg } from '@/lib/og';

export const alt = howItWorksContent.heading;
export const size = OG_SIZE;
export const contentType = 'image/png';

export default async function Image() {
  return renderOg({
    title: howItWorksContent.heading,
    subtitle: howItWorksContent.intro,
    footer: 'akshaygupta.live/how-it-works',
    label: 'BEHIND THE SITE',
  });
}
