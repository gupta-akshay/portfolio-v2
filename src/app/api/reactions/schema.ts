import { z } from 'zod';
import { EMOJI_OPTIONS } from '../../../lib/reactions.ts';

export const reactionSchema = z.object({
  blogSlug: z
    .string()
    .max(255)
    .regex(/^[a-z0-9-]+$/),
  emoji: z.enum(EMOJI_OPTIONS),
  // A UUID today; browsers that reacted before that still hold a short base36
  // hash in localStorage, so both have to pass.
  fingerprint: z.string().regex(/^[a-z0-9-]{1,36}$/),
});
