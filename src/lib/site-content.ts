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
            does: 'Plans the query as if the index existed, then rolls back.',
          },
        ],
      },
      {
        question: 'Why is this query slow?',
        calls: [
          { tool: 'explain_query', does: 'Runs EXPLAIN (ANALYZE) on it.' },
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
