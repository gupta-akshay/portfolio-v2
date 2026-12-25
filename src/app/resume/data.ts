import { getYearsOfExperience } from '@/app/utils/helpers/format';

interface ResumeSkillCategory {
  label: string;
  details: string;
}

interface ResumeRole {
  position: string;
  /** Only when it differs from the company's location */
  location?: string;
  startDate: string;
  endDate: string;
  bullets: string[];
}

interface ResumeCompany {
  company: string;
  location: string;
  summary?: string;
  roles: ResumeRole[];
}

interface ResumeEducation {
  institution: string;
  degree: string;
  area: string;
  location: string;
  date: string;
}

interface ResumeData {
  name: string;
  headline: string;
  location: string;
  email: string;
  website: string;
  linkedin: string;
  github: string;
  summary: string;
  skills: ResumeSkillCategory[];
  experience: ResumeCompany[];
  education: ResumeEducation[];
}

export const resumeData: ResumeData = {
  name: 'Akshay Gupta',
  headline: 'Senior Staff Engineer',
  location: 'Mumbai, India',
  email: 'akshaygupta.live@gmail.com',
  website: 'https://akshaygupta.live',
  linkedin: 'https://www.linkedin.com/in/akshayguptaujn',
  github: 'https://github.com/gupta-akshay',
  summary: `Senior Staff Engineer with ${getYearsOfExperience()}+ years building scalable backend, platform, and AI-enabled systems on GCP. Expert in PostgreSQL performance tuning, distributed messaging, zero-downtime migrations, and cloud cost optimization, with a track record of owning platform-level architecture and leading engineering delivery across high-growth SaaS products.`,
  skills: [
    { label: 'Languages', details: 'TypeScript, JavaScript, Python, Go' },
    {
      label: 'Backend',
      details: 'Node.js, Nest.js, Express.js, Sails.js, REST APIs',
    },
    {
      label: 'AI & Tooling',
      details: 'Model Context Protocol (MCP), RAG, vector & semantic search',
    },
    { label: 'Frontend', details: 'React, Next.js, Redux, TanStack Query' },
    {
      label: 'Databases',
      details: 'PostgreSQL, Redis, Elasticsearch, BigQuery, Firestore',
    },
    {
      label: 'Cloud',
      details:
        'GCP (Cloud SQL, Memorystore, Pub/Sub, Cloud Run, Cloud Storage, Cloud Tasks)',
    },
    { label: 'Messaging', details: 'RabbitMQ, Google Pub/Sub, AWS SQS' },
    { label: 'DevOps', details: 'Docker, ArgoCD, GitHub Actions' },
    { label: 'Observability', details: 'Sentry, New Relic, Kibana' },
    { label: 'Testing', details: 'Jest, Mocha, React Testing Library' },
  ],
  experience: [
    {
      company: 'PeopleGrove',
      location: 'Remote, India',
      summary:
        'Higher-education SaaS company powering student and alumni engagement, AI-driven mentorship, career readiness, and clinical experiential education for 500+ institutions and 20M+ users.',
      roles: [
        {
          position: 'Senior Staff Engineer',
          startDate: '2024-01',
          endDate: 'present',
          bullets: [
            'Leading the architecture and implementation of CoreV3, rebuilding a fragmented legacy PHP ecosystem into a unified, multi-tenant experiential learning platform; establishing tenant isolation, enterprise SSO, and configurable program workflows to support expansion across academic disciplines.',
            'Built a Go MCP server connecting AI coding assistants directly to PostgreSQL for live EXPLAIN analysis, index simulation, and automated health audits; shipped as a dependency-free 15 MB static binary.',
            'Designed and built a hybrid (BM25 + vector) code-search MCP server across multiple repositories, with an indexing pipeline, symbol-graph resolution, and a unified query interface that lets AI agents trace features across repos in a single tool call, speeding up onboarding and AI-driven development.',
            'Architected and delivered a RAG-based support chatbot, designing the document ingestion and embedding pipeline, vector retrieval layer, and response-grounding flow over internal docs and ticket history, automating resolution of recurring client issues and reducing manual support load.',
            'Led the zero-downtime migration of the Student Opportunity Center from Firestore to PostgreSQL, owning rollout strategy and preserving continuity across customer-facing workflows.',
            'Standardized structured logging across services and removed redundant log levels, cutting Google Cloud Logging costs by 50%.',
          ],
        },
        {
          position: 'Engineering Manager',
          startDate: '2022-04',
          endDate: '2023-12',
          bullets: [
            'Mentored and managed 3 engineers through code reviews, architecture guidance, and delivery planning.',
            'Architected and launched an NLP-powered messaging system that lifted user engagement by 20% and customer satisfaction by 10%.',
            'Led and developed a migration tool that transitioned 200+ university customer sites to PeopleGrove V2, reducing manual setup effort while preserving customer continuity.',
            'Designed and built a real-time sync pipeline between BigQuery and Customer.io, increasing marketing campaign effectiveness by 15% through more personalized targeting.',
          ],
        },
        {
          position: 'SDE I - Senior SDE',
          location: 'Mumbai/Remote, India',
          startDate: '2019-03',
          endDate: '2022-03',
          bullets: [
            'Optimized legacy REST APIs through PostgreSQL query tuning, Redis caching, and RabbitMQ-based async processing, cutting response times from ~20 seconds to under 50 milliseconds.',
            'Built a high-volume newsletter service on Google Pub/Sub and SendGrid, delivering personalized content to over 1 million users monthly.',
            "Migrated the legacy AngularJS frontend to React, improving page load times by 25% and modernizing the platform's UI architecture.",
            'Implemented React code-splitting to raise the Lighthouse performance score above 90, improving load times and retention.',
            'Built a weighted-factor bulk matching tool for mentor-mentee pairings, increasing platform engagement and contributing to 15% revenue growth.',
            'Developed a feature-flag management system enabling agile rollouts and reducing rollback incidents by 90%.',
            'Improved backend reliability via worker-thread processing for CPU-intensive tasks, automated cron workflows, and Postmark-based transactional email.',
          ],
        },
      ],
    },
    {
      company: 'Tata Consultancy Services',
      location: 'Hyderabad, India',
      summary: 'Client: ARM Semiconductors · Project: Deal Evaluator & Fusion',
      roles: [
        {
          position: 'Assistant System Engineer',
          startDate: '2017-09',
          endDate: '2019-03',
          bullets: [
            'Built a React application consuming SAP OData services to deliver sales insights for ARM Semiconductors stakeholders, earning recognition from client leadership.',
            'Consolidated Tableau, Power BI, and SAP BusinessObjects reporting into a single React interface, giving business teams unified access to BI dashboards.',
            'Led 10+ React workshops for the internal team, building frontend capability across the practice.',
          ],
        },
      ],
    },
  ],
  education: [
    {
      institution: 'Rajiv Gandhi Proudyogiki Vishwavidyalaya',
      degree: 'BE',
      area: 'Computer Science',
      location: 'Indore, India',
      date: 'Jan 2013 – Jan 2017',
    },
  ],
};
