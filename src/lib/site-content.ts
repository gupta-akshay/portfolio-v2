/** What search results and link previews say about the site */
export const siteDescription =
  'Senior Staff Engineer at PeopleGrove who turns slow platforms into fast ones. Writes about PostgreSQL, search and lessons from production.';

export const homeContent = {
  role: 'Senior Staff Engineer',
  lead: 'I turn slow, tangled platforms into fast ones',
  employer: {
    name: 'PeopleGrove',
    url: 'https://www.peoplegrove.com',
  },
  intro:
    'whose software serves 500+ institutions, I led the tool that moved 200+ university sites to a new platform and took slow API calls from about 20 seconds to under 50 milliseconds.',
};

// Claims here come from the resume (src/app/resume/data.ts) and the linked posts
export const workContent = {
  featured: {
    title: 'Postgres MCP server',
    text: 'Lets AI coding assistants work with a live PostgreSQL database instead of guessing at it. Nine tools in one 15 MB Go binary.',
    post: '/blog/postgres-mcp-server',
    source: 'https://github.com/gupta-akshay/postgres-mcp',
    sessions: [
      {
        question:
          'Show me the 10 slowest queries, then simulate an index on orders(user_id, status).',
        calls: [
          {
            tool: 'get_top_queries',
            does: 'Reads the slowest queries from pg_stat_statements.',
          },
          {
            tool: 'explain_query',
            does: 'Plans the query as if the index existed. On a million sample orders, the cost fell from 15,584 to 12.',
          },
        ],
      },
      {
        question: 'Why is this query slow?',
        calls: [
          {
            tool: 'explain_query',
            does: 'Runs EXPLAIN (ANALYZE) on it. The sample query read a million rows to return two.',
          },
          {
            tool: 'analyze_query_indexes',
            does: 'Asks the planner what each candidate index would save.',
          },
        ],
      },
      {
        question: 'Is this database healthy?',
        calls: [
          {
            tool: 'analyze_db_health',
            does: 'Runs seven checks in parallel, from vacuum and XID wraparound to replication lag and invalid indexes.',
          },
        ],
      },
    ],
  },
  others: [
    {
      title: 'RAG support chatbot',
      steps: ['Docs + tickets', 'Vector search', 'Grounded answer'],
      text: 'Answers support questions from internal docs and ticket history. My team and I built the first version in a 24-hour hackathon, and won.',
      link: {
        label: 'How we built it',
        href: '/blog/building-a-rag-powered-support-chatbot-in-24-hours-of-hackathon',
      },
    },
    {
      title: 'Code search for AI agents',
      steps: ['BM25 + vectors', 'Symbol graph', 'One tool call'],
      text: 'An MCP server that lets AI agents trace a feature across several repositories at once. It speeds up onboarding too.',
      link: {
        label: 'How hybrid search works',
        href: '/blog/elasticsearch-hybrid-search-bm25-knn-rrf',
      },
    },
  ],
};

export const aboutContent = {
  heading: 'PostgreSQL, search and platforms',
  paragraphs: [
    'I am a Senior Staff Engineer at PeopleGrove with {years}+ years of experience. I work on PostgreSQL performance, search and platform rebuilds, from architecture to rollout.',
    'I lead the architecture of CoreV3, which replaces a patchwork of legacy PHP systems with one platform. I have also led a zero-downtime move from Firestore to PostgreSQL, halved our logging bill, and managed a team of three engineers. Outside work, I produce music.',
  ],
  skillsIntro:
    'Tools I have shipped with. PostgreSQL is the one I write about most.',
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
  // One of my own tracks; its real waveform is the site's recurring graphic
  signatureTrack: {
    title: 'Voice of Peace',
    path: 'tracks/[2022][A-Shay][Voice of Peace][Original][A-Shay].mp3',
  },
  paragraphs: [
    'Music is a creative practice that complements my engineering work. This collection includes original productions and remixes across electronic and melodic styles.',
    'Each track reflects experimentation in arrangement, texture, and rhythm, with the same attention to detail I bring to software.',
  ],
};

const repository = 'https://github.com/gupta-akshay/portfolio-v2';
const sourceOf = (path: string) => `${repository}/tree/main/${path}`;

export const howItWorksContent = {
  heading: 'How this site works',
  intro:
    'Next.js, React and plain Sass, hosted on Vercel. No UI kit and no animation library.',
  repository,
  figures: {
    title: 'Figures you can break',
    text: 'Two posts run a small model in your browser. The job queue was replayed against PostgreSQL 17, and the search ranking is tested against the worked example in the Elasticsearch docs. The images here are their link previews, drawn by the same code.',
    posts: [
      {
        slug: 'postgresql-skip-locked-job-queue-workers',
        label: 'Break the job queue',
      },
      {
        slug: 'elasticsearch-hybrid-search-bm25-knn-rrf',
        label: 'Merge two rankings',
      },
    ],
  },
  parts: [
    {
      title: 'The dots notice you',
      text: 'One canvas swells the background dots around your mouse, and a press or a tap sends out a ring. Once the dots settle it draws nothing at all. It stays off if your device asks for less motion.',
      source: sourceOf('src/app/components/PointerEffects'),
    },
    {
      title: 'You only download what you open',
      text: 'The blog index imports every post to read its title and date. The figures are split out, so the 3 KB search ranking loads in its own post and nowhere else.',
      source: sourceOf('src/app/components/HybridSearch'),
    },
    {
      title: 'My career is to scale',
      text: 'Every role sits on one time axis, placed by its real start and end dates. Arrow keys move through it.',
      see: { label: 'See the timeline', href: '/about' },
      source: sourceOf('src/app/components/Experience'),
    },
    {
      title: 'Themes are variables',
      text: 'Dark and light are two sets of CSS variables, so most components know nothing about them. Your first visit follows your device. After that, your choice wins.',
      source: sourceOf('src/app/styles/globals.scss'),
    },
    {
      title: 'Missing pages get a query plan',
      text: 'Ask for a page that does not exist and you get a made-up EXPLAIN ANALYZE of your request: a full scan that finds nothing.',
      see: { label: 'Get lost', href: '/this-page-does-not-exist' },
      source: sourceOf('src/app/not-found.tsx'),
    },
    {
      title: 'Waveforms are worked out early',
      text: 'Each track is reduced to 400 numbers before you arrive. Doing that in your browser would mean downloading every song you play twice.',
      see: { label: 'See the waveforms', href: '/music' },
      source: sourceOf('scripts/generate-track-peaks.mjs'),
    },
  ],
};
