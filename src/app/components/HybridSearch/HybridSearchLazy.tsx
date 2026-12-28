'use client';

import dynamic from 'next/dynamic';

// Kept out of the pages that import every post, as in JobQueueLazy
export default dynamic(() => import('./HybridSearch'));
