'use client';

import { useState, useEffect } from 'react';
import { getOrCreateFingerprint } from '@/app/utils/fingerprint';
import { logger } from '@/app/utils/logger';
import { EMOJI_OPTIONS } from '@/lib/reactions';

import styles from './EmojiReactions.module.scss';

interface Reaction {
  emoji: string;
  count: number;
}

interface EmojiReactionsProps {
  blogSlug: string;
}

export default function EmojiReactions({ blogSlug }: EmojiReactionsProps) {
  const [reactions, setReactions] = useState<Reaction[]>([]);
  const [userReactions, setUserReactions] = useState<string[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [status, setStatus] = useState<'loading' | 'ready' | 'failed'>(
    'loading'
  );
  const [hasError, setHasError] = useState(false);

  const handleReaction = async (emoji: string) => {
    if (isLoading) return;

    setIsLoading(true);
    setHasError(false);

    try {
      const fingerprint = getOrCreateFingerprint();
      const response = await fetch('/api/reactions', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          blogSlug,
          emoji,
          fingerprint,
        }),
      });

      if (response.ok) {
        const data = await response.json();
        setReactions(data.reactions || []);
        // Update user reactions based on the toggle action
        if (data.userReaction) {
          setUserReactions((prev) => [...prev, emoji]);
        } else {
          setUserReactions((prev) => prev.filter((r) => r !== emoji));
        }
      } else {
        setHasError(true);
      }
    } catch (error) {
      setHasError(true);
      logger.error('Error adding reaction:', error);
    } finally {
      setIsLoading(false);
    }
  };

  // Load reactions on component mount
  useEffect(() => {
    const abortController = new AbortController();

    const fetchReactions = async (signal: AbortSignal) => {
      try {
        const fingerprint = getOrCreateFingerprint();

        // Add timestamp to prevent any caching
        const timestamp = Date.now();
        const response = await fetch(
          `/api/reactions?blogSlug=${encodeURIComponent(blogSlug)}&fingerprint=${encodeURIComponent(fingerprint)}&t=${timestamp}`,
          {
            signal,
            cache: 'no-store',
            headers: {
              'Cache-Control': 'no-cache, no-store, must-revalidate',
              Pragma: 'no-cache',
              Expires: '0',
            },
          }
        );
        if (!response.ok) throw new Error(`HTTP ${response.status}`);

        const data = await response.json();
        setReactions(data.reactions || []);
        setUserReactions(data.userReactions || []);
        setStatus('ready');
      } catch (error) {
        // Aborted because the component unmounted, which is not a failure
        if (signal.aborted) return;
        logger.error('Error fetching reactions:', error);
        setStatus('failed');
      }
    };

    void fetchReactions(abortController.signal); // async — setState is never called synchronously

    return () => abortController.abort();
  }, [blogSlug]);

  const getReactionCount = (emoji: string) => {
    const reaction = reactions.find((r) => r.emoji === emoji);
    return reaction ? reaction.count : 0;
  };

  // Without the saved state every count would be wrong, and a click could remove
  // an earlier reaction instead of adding one
  if (status === 'failed') return null;

  return (
    <div className={styles.reactions} role='group' aria-label='Reactions'>
      <p className={styles.prompt}>Leave a reaction</p>
      <div className={styles.buttons}>
        {EMOJI_OPTIONS.map((emoji) => {
          const count = getReactionCount(emoji);

          return (
            <button
              key={emoji}
              type='button'
              onClick={() => handleReaction(emoji)}
              disabled={status === 'loading'}
              // Not `disabled`, which would drop keyboard focus on every press
              aria-disabled={isLoading}
              aria-pressed={userReactions.includes(emoji)}
              aria-label={`React with ${emoji}${status === 'ready' ? `, ${count} so far` : ''}`}
              className={styles.button}
            >
              <span className={styles.emoji}>{emoji}</span>
              <span className={styles.count}>
                {status === 'ready' ? count : '–'}
              </span>
            </button>
          );
        })}
      </div>
      {hasError && (
        <p className={styles.error} role='alert'>
          Could not save your reaction. Please try again.
        </p>
      )}
    </div>
  );
}
