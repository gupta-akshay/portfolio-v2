interface ExperienceRole {
  id: string;
  position: string;
  /** Fits on a timeline clip a few characters wide */
  shortTitle: string;
  startDate: string;
  endDate?: string;
  description: string;
}

export interface CompanyExperience {
  company: string;
  location: string;
  logo: string;
  startDate: string;
  endDate?: string;
  roles: ExperienceRole[];
}

export const experienceData: CompanyExperience[] = [
  {
    company: 'PeopleGrove',
    location: 'Remote, India',
    logo: '/images/peoplegrove.webp',
    startDate: '2019-03-18',
    roles: [
      {
        id: 'senior-staff-engineer',
        position: 'Senior Staff Engineer',
        shortTitle: 'Senior Staff',
        startDate: '2024-01-01',
        description:
          'Leading the architecture and implementation of CoreV3, a multi-tenant experiential learning platform that replaces a fragmented legacy PHP ecosystem. Built MCP servers that let AI assistants analyze PostgreSQL and search code across repositories, delivered a RAG-based support chatbot, led the zero-downtime migration of the Student Opportunity Center from Firestore to PostgreSQL, and cut Google Cloud Logging costs by 50%.',
      },
      {
        id: 'engineering-manager',
        position: 'Engineering Manager',
        shortTitle: 'Eng. Manager',
        startDate: '2022-04-01',
        endDate: '2023-12-31',
        description:
          'Mentored and managed 3 engineers, launched an NLP-powered messaging system that lifted user engagement by 20%, built a real-time sync pipeline between BigQuery and Customer.io, and led a migration tool that moved 200+ university customer sites to PeopleGrove V2.',
      },
      {
        id: 'senior-sde',
        position: 'Senior Software Development Engineer',
        shortTitle: 'Senior SDE',
        startDate: '2021-04-01',
        endDate: '2022-03-31',
        description:
          'Dramatically optimized PostgreSQL queries for substantial dataset, spearheaded a large-scale newsletter service, and implemented front-end optimizations, significantly boosting user experience.',
      },
      {
        id: 'sde-ii',
        position: 'Software Development Engineer II',
        shortTitle: 'SDE II',
        startDate: '2020-04-01',
        endDate: '2021-03-31',
        description:
          'Developed automated cron jobs, transitioned code from AngularJS to React enhancing user engagement, and mastered worker threads for efficient processing of CPU-intensive tasks.',
      },
      {
        id: 'sde-i',
        position: 'Software Development Engineer I',
        shortTitle: 'SDE I',
        startDate: '2019-03-18',
        endDate: '2020-03-31',
        description:
          "Innovated 'Bulk Matching' tool enhancing revenue, developed 'Launch Groups' for feature-flagged releases, and streamlined email communications with Postmark integration.",
      },
    ],
  },
  {
    company: 'Tata Consultancy Services',
    location: 'Hyderabad, India',
    logo: '/images/tcs.svg',
    startDate: '2017-09-13',
    endDate: '2019-03-17',
    roles: [
      {
        id: 'ase-tcs',
        position: 'Assistant System Engineer',
        shortTitle: 'ASE',
        startDate: '2018-10-14',
        endDate: '2019-03-17',
        description:
          'Built an integrated application combining Tableau, PowerBI, and SAP BO with SSO via Azure and conducted extensive React training, elevating organizational development capabilities.',
      },
      {
        id: 'ase-trainee-tcs',
        position: 'Assistant System Engineer - Trainee',
        shortTitle: 'Trainee',
        startDate: '2017-09-13',
        endDate: '2018-09-30',
        description:
          'Completed intensive Java and Spring Boot training and developed a dashboard application with SAP OData, providing actionable sales insights.',
      },
    ],
  },
];
