export const homeContent = {
  role: 'Senior Staff Engineer',
  lead: 'Building high-quality product experiences and reliable systems',
  employer: {
    name: 'PeopleGrove',
    url: 'https://www.peoplegrove.com',
  },
  intro:
    'translating product goals into scalable architecture and polished user interfaces. My focus is delivering software that performs well, feels intuitive, and creates measurable business impact.',
};

export const aboutContent = {
  heading: 'Engineering Leadership with Product Focus',
  paragraphs: [
    'I am a Senior Staff Engineer with {years}+ years of experience building scalable backend, platform, and AI-enabled systems on GCP. I work across architecture, delivery, and mentoring to help teams ship faster without compromising quality.',
    'My strengths include PostgreSQL performance tuning, distributed messaging, zero-downtime migrations, and cloud cost optimization. Outside work, I produce music and stay active in developer communities.',
  ],
  skillsIntro:
    "I love building websites and apps from start to finish! Over the years, I've learned to use many different tools to create amazing things on the internet.",
  education: [
    {
      dates: '2013-2017',
      qualification: 'Bachelor of Engineering in Computer Science',
      institution: 'RGPV, India',
    },
    {
      dates: '2013',
      qualification: 'High School Diploma',
      institution: 'Central Board of Secondary Education',
    },
  ],
};

export const blogIntro =
  'Long-form notes on engineering, architecture, performance, and practical lessons from shipping production software.';

export const contactContent = {
  heading: "Let's connect",
  intro:
    'I am open to high-impact product collaborations, engineering leadership roles, and strategic consulting engagements.',
  location: 'Mumbai, Maharashtra, India',
  emails: ['contact@akshaygupta.live', 'akshaygupta.live@gmail.com'],
};

// `color` is the brand mark's colour. GitHub, Medium and Dev.to are black
// wordmarks by design — they would vanish on the dark canvas, so they are left
// without one and follow the theme's ink instead.
export const socialLinks = [
  { label: 'GitHub', url: 'https://github.com/gupta-akshay', icon: 'github' },
  {
    label: 'LinkedIn',
    url: 'https://www.linkedin.com/in/akshayguptaujn',
    icon: 'linkedin',
    color: '#0a66c2',
  },
  {
    label: 'Medium',
    url: 'https://medium.com/@akshaygupta.live',
    icon: 'medium',
  },
  { label: 'Dev.to', url: 'https://dev.to/akshay_gupta', icon: 'dev' },
  {
    label: 'Instagram',
    url: 'https://www.instagram.com/dja_shay',
    icon: 'instagram',
    color: '#e4405f',
  },
  {
    label: 'Facebook',
    url: 'https://www.facebook.com/deejay.ashay',
    icon: 'facebook',
    color: '#1877f2',
  },
  {
    label: 'SoundCloud',
    url: 'https://soundcloud.com/dj_ashay',
    icon: 'soundcloud',
    color: '#ff5500',
  },
] as const;

export const musicContent = {
  paragraphs: [
    'Music is a creative practice that complements my engineering work. This collection includes original productions and remixes across electronic and melodic styles.',
    'Each track reflects experimentation in arrangement, texture, and rhythm, with the same attention to detail I bring to software.',
  ],
};
