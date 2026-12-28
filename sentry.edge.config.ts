// This file configures the initialization of Sentry for edge features (middleware, edge routes, and so on).
// The config you add here will be used whenever one of the edge features is loaded.
// Note that this config is unrelated to the Vercel Edge Runtime and is also required when running locally.
// https://docs.sentry.io/platforms/javascript/guides/nextjs/

import * as Sentry from '@sentry/nextjs';
import { dataCollection } from './src/lib/sentry-data-collection';

Sentry.init({
  dsn: 'https://92f04de2356d976f2dbb123c711a4828@o4510544988995584.ingest.de.sentry.io/4510544991748176',

  // Local builds only print to the console. Vercel sets this on every deployment.
  enabled: Boolean(process.env.NEXT_PUBLIC_VERCEL_ENV),

  // Sample 10% of transactions in production, 100% elsewhere.
  tracesSampleRate: process.env.NODE_ENV === 'production' ? 0.1 : 1,

  dataCollection,
});
