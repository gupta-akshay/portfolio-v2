import { NextRequest, NextResponse } from 'next/server';
import { eq, and, count, DrizzleQueryError } from 'drizzle-orm';
import * as Sentry from '@sentry/nextjs';
import { db } from '../../../../db';
import { blogReactions, anonymousUsers } from '../../../../db/schema';
import { logger } from '@/app/utils/logger';
import { rateLimit } from '@/app/utils/ratelimit';
import { getBlogBySlug } from '@/lib/mdx';
import { reactionSchema } from './schema';

function reportDuration(
  method: 'GET' | 'POST',
  start: number,
  failed: boolean
) {
  Sentry.metrics.distribution(
    'api.reactions.duration',
    performance.now() - start,
    {
      unit: 'millisecond',
      attributes: failed ? { method, error: 'true' } : { method },
    }
  );
}

// Drizzle writes the bound values, fingerprint included, into its error message.
// Log the database's own error instead so they stay out of Sentry.
function withoutParams(error: unknown): unknown {
  return error instanceof DrizzleQueryError
    ? (error.cause ?? new Error('Database query failed'))
    : error;
}

// GET: Get reactions for a blog post
export async function GET(request: NextRequest) {
  const start = performance.now();
  let failed = false;
  try {
    const { searchParams } = new URL(request.url);
    const blogSlug = searchParams.get('blogSlug');
    const fingerprint = searchParams.get('fingerprint');

    if (!blogSlug) {
      return NextResponse.json(
        { error: 'Blog slug is required' },
        { status: 400 }
      );
    }

    // Get all reactions for this blog post with counts
    const reactions = await db
      .select({
        emoji: blogReactions.emoji,
        count: count(),
      })
      .from(blogReactions)
      .where(eq(blogReactions.blogSlug, blogSlug))
      .groupBy(blogReactions.emoji);

    // If fingerprint is provided, get the user's reactions for this blog post
    let userReactions: string[] = [];
    if (fingerprint) {
      const user = await db
        .select()
        .from(anonymousUsers)
        .where(eq(anonymousUsers.fingerprint, fingerprint))
        .limit(1);

      if (user.length > 0 && user[0]?.id) {
        const userReactionData = await db
          .select({
            emoji: blogReactions.emoji,
          })
          .from(blogReactions)
          .where(
            and(
              eq(blogReactions.blogSlug, blogSlug),
              eq(blogReactions.userId, user[0].id)
            )
          );

        userReactions = userReactionData.map((r) => r.emoji);
      }
    }

    const response = NextResponse.json({
      reactions,
      userReactions,
    });

    // Aggregate counts (no fingerprint) are safe to share via CDN.
    // Fingerprint-scoped responses include per-user data, so keep them private.
    if (fingerprint) {
      response.headers.set(
        'Cache-Control',
        'private, max-age=0, must-revalidate'
      );
    } else {
      response.headers.set(
        'Cache-Control',
        'public, s-maxage=60, stale-while-revalidate=300'
      );
    }

    return response;
  } catch (error) {
    failed = true;
    logger.error('Error fetching reactions:', withoutParams(error));
    return NextResponse.json(
      { error: 'Failed to fetch reactions' },
      { status: 500 }
    );
  } finally {
    reportDuration('GET', start, failed);
  }
}

// POST: Add or update a reaction
export async function POST(request: NextRequest) {
  const start = performance.now();
  let failed = false;
  try {
    const limit = rateLimit(request, {
      id: 'reactions',
      limit: 30,
      windowMs: 60_000,
    });
    if (!limit.ok) {
      Sentry.metrics.count('api.reactions.rate_limited', 1);
      return NextResponse.json(
        { error: 'Too many requests. Please try again shortly.' },
        {
          status: 429,
          headers: { 'Retry-After': String(limit.retryAfterSec) },
        }
      );
    }

    const parsed = reactionSchema.safeParse(
      await request.json().catch(() => null)
    );
    if (!parsed.success || !(await getBlogBySlug(parsed.data.blogSlug))) {
      return NextResponse.json({ error: 'Invalid reaction' }, { status: 400 });
    }
    const { blogSlug, emoji, fingerprint } = parsed.data;

    // Find or create the anonymous user in one statement, so two first-time
    // requests cannot race each other on the unique fingerprint.
    const [user] = await db
      .insert(anonymousUsers)
      .values({ fingerprint })
      .onConflictDoUpdate({
        target: anonymousUsers.fingerprint,
        set: { lastSeen: new Date() },
      })
      .returning({ id: anonymousUsers.id });
    const userId = user!.id;

    // Toggle: remove the reaction if it exists, otherwise add it. The unique
    // index turns a concurrent second insert into a no-op.
    const removed = await db
      .delete(blogReactions)
      .where(
        and(
          eq(blogReactions.blogSlug, blogSlug),
          eq(blogReactions.userId, userId),
          eq(blogReactions.emoji, emoji)
        )
      )
      .returning({ id: blogReactions.id });

    const isRemoving = removed.length > 0;
    if (!isRemoving) {
      await db
        .insert(blogReactions)
        .values({ blogSlug, emoji, userId })
        .onConflictDoNothing();
    }

    Sentry.metrics.count('blog.reaction.toggle', 1, {
      attributes: {
        emoji,
        blog_slug: blogSlug,
        action: isRemoving ? 'removed' : 'added',
      },
    });

    // Return updated reaction counts
    const reactions = await db
      .select({
        emoji: blogReactions.emoji,
        count: count(),
      })
      .from(blogReactions)
      .where(eq(blogReactions.blogSlug, blogSlug))
      .groupBy(blogReactions.emoji);

    return NextResponse.json({
      success: true,
      reactions,
      userReaction: isRemoving ? null : emoji,
    });
  } catch (error) {
    failed = true;
    logger.error('Error adding reaction:', withoutParams(error));
    return NextResponse.json(
      { error: 'Failed to add reaction' },
      { status: 500 }
    );
  } finally {
    reportDuration('POST', start, failed);
  }
}
