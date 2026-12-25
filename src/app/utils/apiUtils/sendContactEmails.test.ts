import assert from 'node:assert/strict';
import { test } from 'node:test';
import type { Resend } from 'resend';
import { sendContactEmails } from './sendContactEmails.ts';

const message = {
  name: 'Your account is locked',
  email: "o'brien@example.com",
  subject: 'Hi',
  message: '<b>Hello</b>',
};

type Sent = { to: string[]; replyTo?: string; html: string };

/** Fake client: `failures[i]` is the error Resend returns for the i-th send. */
const fakeEmails = (failures: (string | null)[]) => {
  const sent: Sent[] = [];
  const send = async (payload: Sent) => {
    const failure = failures[sent.length];
    sent.push(payload);
    return { data: null, error: failure ? { message: failure } : null };
  };
  return { sent, emails: { send } as unknown as Resend['emails'] };
};

test('a rejected enquiry throws and sends no auto-reply', async () => {
  const { sent, emails } = fakeEmails(['API key is invalid']);
  await assert.rejects(
    sendContactEmails(emails, message, () => {}),
    /API key is invalid/
  );
  assert.equal(sent.length, 1);
});

test('a rejected auto-reply is reported but does not fail the enquiry', async () => {
  const { emails } = fakeEmails([null, 'bad address']);
  const errors: unknown[] = [];
  await sendContactEmails(emails, message, (error) => errors.push(error));
  assert.equal(errors.length, 1);
});

test('submitted text is escaped for me and absent from the auto-reply', async () => {
  const { sent, emails } = fakeEmails([]);
  await sendContactEmails(emails, message, (error) =>
    assert.fail(String(error))
  );
  const [enquiry, reply] = sent;
  assert.equal(enquiry?.replyTo, message.email);
  assert.match(enquiry!.html, /&lt;b&gt;Hello&lt;\/b&gt;/);
  assert.deepEqual(reply?.to, [message.email]);
  assert.doesNotMatch(reply!.html, /account is locked|\{\{/);
});
