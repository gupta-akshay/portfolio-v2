import type { init } from '@sentry/nextjs';

/**
 * What Sentry may collect, shared by all three `Sentry.init` calls. The SDK
 * default sends everything; contact messages and visitor IPs must stay out.
 */
export const dataCollection = {
  userInfo: false,
  cookies: false,
  // The other headers include the visitor's IP (x-forwarded-for).
  httpHeaders: { allow: ['user-agent'] },
  httpBodies: [],
  // Identifies a browser across visits (GET /api/reactions).
  urlQueryParams: { deny: ['fingerprint'] },
  databaseQueryData: false,
  // Local variables in a failing request can hold the submitted form.
  stackFrameVariables: false,
} satisfies NonNullable<Parameters<typeof init>[0]>['dataCollection'];
