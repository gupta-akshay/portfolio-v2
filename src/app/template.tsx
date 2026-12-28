import { ViewTransition } from 'react';

// A template remounts when the top-level section changes, which is what makes
// enter/exit fire; the root layout persists and never would. Moving deeper
// inside a section (/blog → /blog/post) keeps this mounted, so there only the
// cover image morphs.
export default function Template({ children }: { children: React.ReactNode }) {
  return (
    <ViewTransition enter='page' exit='page' default='none'>
      <div>{children}</div>
    </ViewTransition>
  );
}
