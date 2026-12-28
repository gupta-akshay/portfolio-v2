'use client';

import dynamic from 'next/dynamic';

// Home and the blog index import every post for its metadata, and would
// otherwise download this figure too. It is still rendered on the server.
export default dynamic(() => import('./JobQueue'));
