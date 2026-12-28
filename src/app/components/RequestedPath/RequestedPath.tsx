'use client';

import { useSyncExternalStore } from 'react';

const neverChanges = () => () => {};

/**
 * The 404 page is prerendered once for every URL, so the requested path is
 * only known in the browser.
 */
export default function RequestedPath() {
  return useSyncExternalStore(
    neverChanges,
    () => window.location.pathname,
    () => ''
  );
}
