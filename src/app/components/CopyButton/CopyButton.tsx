'use client';

import { MouseEvent, useState } from 'react';

/** Copies the code block it sits in. */
export default function CopyButton() {
  const [label, setLabel] = useState('Copy');

  const copy = async (event: MouseEvent<HTMLButtonElement>) => {
    const code = event.currentTarget
      .closest('.code-block')
      ?.querySelector('pre')?.textContent;

    try {
      await navigator.clipboard.writeText(code ?? '');
      setLabel('Copied');
    } catch {
      setLabel('Copy failed');
    }
    setTimeout(() => setLabel('Copy'), 1600);
  };

  return (
    <button type='button' onClick={copy} aria-live='polite'>
      {label}
    </button>
  );
}
