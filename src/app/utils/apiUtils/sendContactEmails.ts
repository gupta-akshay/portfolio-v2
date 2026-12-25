import type { Resend } from 'resend';
import { escapeHtml, replaceMergeFields } from './replaceMergeFields.ts';
import userHtmlString from './userEmailHTML.ts';
import leadGenHtmlString from './leadGenHTML.ts';

interface ContactMessage {
  name: string;
  email: string;
  subject: string;
  message: string;
}

/**
 * Delivers the enquiry, then the auto-reply. Resend reports failures as a
 * returned `error` instead of throwing: a lost enquiry must fail the request,
 * a lost auto-reply is only handed to `onReplyError`.
 */
export async function sendContactEmails(
  emails: Pick<Resend['emails'], 'send'>,
  { name, email, subject, message }: ContactMessage,
  onReplyError: (error: unknown) => void
): Promise<void> {
  // The envelope address must stay raw — ' and & are legal in a mailbox, and
  // escaping them would send the confirmation to an address that cannot
  // receive it. Only the copy interpolated into the HTML body is escaped.
  const enquiry = await emails.send({
    from: 'Contact Enquiry - Akshay Gupta <contact@akshaygupta.live>',
    to: ['contact@akshaygupta.live'],
    cc: ['akshaygupta.live@gmail.com'],
    replyTo: email,
    subject: 'New Contact Enquiry',
    html: replaceMergeFields({
      messageString: leadGenHtmlString,
      mergeFields: {
        name: escapeHtml(name),
        email: escapeHtml(email),
        subject: escapeHtml(subject),
        message: escapeHtml(message),
      },
    }),
  });
  if (enquiry.error) {
    throw new Error(`Resend rejected the enquiry: ${enquiry.error.message}`);
  }

  // Goes to an unverified address, so it must never contain submitted text.
  const reply = await emails.send({
    from: 'Akshay Gupta <contact@akshaygupta.live>',
    to: [email],
    subject: 'Thank you for contacting! I will reach out to you soon!',
    html: userHtmlString,
  });
  if (reply.error) {
    onReplyError(
      new Error(`Resend rejected the auto-reply: ${reply.error.message}`)
    );
  }
}
