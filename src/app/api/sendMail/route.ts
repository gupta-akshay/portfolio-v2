import { NextRequest, NextResponse } from 'next/server';
import { Resend } from 'resend';
import { z } from 'zod';
import * as Sentry from '@sentry/nextjs';
import { sendContactEmails } from '@/app/utils/apiUtils/sendContactEmails';
import { logger } from '@/app/utils/logger';
import { rateLimit } from '@/app/utils/ratelimit';
import { serverEnv } from '@/env';
import { CONTACT_LIMITS } from '@/lib/contact-limits';

// Define a schema for input validation
const contactSchema = z.object({
  name: z
    .string()
    .trim()
    .min(1, { message: 'Name is required' })
    .max(CONTACT_LIMITS.name),
  email: z
    .string()
    .trim()
    .email({ message: 'Invalid email address' })
    .max(CONTACT_LIMITS.email),
  subject: z.string().trim().max(CONTACT_LIMITS.subject).default(''),
  message: z
    .string()
    .trim()
    .min(1, { message: 'Message is required' })
    .max(CONTACT_LIMITS.message),
});

const resend = new Resend(serverEnv.RESEND_API_KEY);

/**
 * Handle contact form submission
 * @param req - Next.js request object
 * @returns API response with success/error status
 */
export async function POST(req: NextRequest) {
  const start = performance.now();
  let failed = false;
  try {
    const limit = rateLimit(req, {
      id: 'sendMail',
      limit: 5,
      windowMs: 60 * 60 * 1000,
    });
    if (!limit.ok) {
      Sentry.metrics.count('api.sendmail.rate_limited', 1);
      return NextResponse.json(
        {
          success: false,
          message: 'Too many requests. Please try again later.',
        },
        {
          status: 429,
          headers: { 'Retry-After': String(limit.retryAfterSec) },
        }
      );
    }

    const body = await req.json().catch(() => null);

    // Validate input using Zod
    const result = contactSchema.safeParse(body);

    if (!result.success) {
      return NextResponse.json(
        {
          success: false,
          message: 'Invalid input',
          errors: result.error.flatten().fieldErrors,
        },
        { status: 400 }
      );
    }

    await sendContactEmails(resend.emails, result.data, (error) =>
      logger.error('Error in sending contact auto-reply:', error)
    );

    Sentry.metrics.count('contact.email.sent', 1, {
      attributes: { status: 'success' },
    });

    return NextResponse.json({
      success: true,
      message: 'Email sent successfully',
    });
  } catch (e) {
    failed = true;
    logger.error('Error in sending mail:', e);
    Sentry.metrics.count('contact.email.sent', 1, {
      attributes: { status: 'error' },
    });

    return NextResponse.json(
      { success: false, message: 'Error in sending mail' },
      { status: 500 }
    );
  } finally {
    Sentry.metrics.distribution(
      'api.sendmail.duration',
      performance.now() - start,
      {
        unit: 'millisecond',
        ...(failed && { attributes: { error: 'true' } }),
      }
    );
  }
}
