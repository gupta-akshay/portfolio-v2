// This file configures the initialization of Sentry on the client.
// The added config here will be used whenever a users loads a page in their browser.
// https://docs.sentry.io/platforms/javascript/guides/nextjs/

import * as Sentry from '@sentry/nextjs';
import { dataCollection } from '@/lib/sentry-data-collection';
import { denyUrls, ignoreErrors } from '@/lib/sentry-ignored';

Sentry.init({
  dsn: 'https://92f04de2356d976f2dbb123c711a4828@o4510544988995584.ingest.de.sentry.io/4510544991748176',

  // Local builds only print to the console. Vercel sets this on every deployment.
  enabled: Boolean(process.env.NEXT_PUBLIC_VERCEL_ENV),

  // Sample 10% of transactions in production, 100% elsewhere.
  tracesSampleRate: process.env.NODE_ENV === 'production' ? 0.1 : 1,

  dataCollection,
  ignoreErrors,
  denyUrls,
});

export const onRouterTransitionStart = Sentry.captureRouterTransitionStart;
