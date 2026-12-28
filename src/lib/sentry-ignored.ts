/** Browser errors that no change to this site can fix, so Sentry drops them. */
export const ignoreErrors = [
  // The connection dropped, or a crawler left mid-request. Chrome, Safari and
  // Firefox each word it differently. A reply with an error status still counts.
  /^TypeError: (Failed to fetch|Load failed|NetworkError when attempting to fetch resource\.)( \(.+\))?$/,
  // Microsoft's email link scanner.
  /Object Not Found Matching Id:\d+, MethodName:/,
];

/** The Vercel toolbar, which only the site's owner is shown. */
export const denyUrls = [/\/_next-live\//];
