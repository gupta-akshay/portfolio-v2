'use client';

import { useState } from 'react';
import toast from 'react-hot-toast';
import { logger } from '@/app/utils/logger';
import { CONTACT_LIMITS } from '@/lib/contact-limits';

import styles from './ContactFormInteractive.module.scss';

const FIELDS = [
  {
    name: 'name',
    label: 'Name',
    placeholder: 'Full name',
    type: 'text',
    autoComplete: 'name',
  },
  {
    name: 'email',
    label: 'Email',
    placeholder: 'you@example.com',
    type: 'email',
    autoComplete: 'email',
  },
  {
    name: 'subject',
    label: 'Subject',
    placeholder: 'What is this regarding?',
    type: 'text',
    autoComplete: 'off',
  },
  {
    name: 'message',
    label: 'Message',
    placeholder: 'Your message',
    rows: 7,
  },
] as const;

const EMPTY = { name: '', email: '', subject: '', message: '' };
type FieldElement = HTMLInputElement | HTMLTextAreaElement;

export default function ContactFormInteractive() {
  const [values, setValues] = useState(EMPTY);
  const [isSending, setIsSending] = useState(false);

  const [errors, setErrors] = useState(EMPTY);

  // The browser's own checks and wording, shown under the field instead of in a
  // bubble that disappears
  const showError = (field: FieldElement) =>
    setErrors((prev) => ({ ...prev, [field.name]: field.validationMessage }));

  const handleChange = (e: React.ChangeEvent<FieldElement>) => {
    const field = e.currentTarget;
    setValues((prev) => ({ ...prev, [field.name]: field.value }));
    // Typing can clear an error but never raises one mid-word. In an emptied
    // field the old error would still quote what was there.
    if (field.validity.valid || !field.value) {
      setErrors((prev) => ({ ...prev, [field.name]: '' }));
    }
  };

  const handleInvalid = (e: React.FormEvent<FieldElement>) => {
    e.preventDefault();
    showError(e.currentTarget);
    e.currentTarget.form
      ?.querySelector<FieldElement>('.field:invalid')
      ?.focus();
  };

  // The browser blocks submit until every `required` field is filled and the
  // address parses, so the input is well-formed by the time we get here. The
  // API route re-validates with zod regardless — that is the real boundary.
  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setIsSending(true);

    try {
      await toast.promise(
        (async () => {
          const response = await fetch('/api/sendMail', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(values),
          });

          if (!response.ok) {
            const errorData = await response.json().catch(() => ({}));
            // Stricter than the browser, which accepts spaces and `a@b`
            for (const [name, messages] of Object.entries<string[]>(
              errorData.errors ?? {}
            )) {
              setErrors((prev) => ({ ...prev, [name]: messages[0] ?? '' }));
            }
            throw new Error(
              errorData.message || `HTTP error! status: ${response.status}`
            );
          }

          return response;
        })(),
        {
          loading: 'Sending Message...',
          success: () => {
            setValues(EMPTY);
            return 'Message sent successfully!';
          },
          error: ({ message }: Error) => {
            if (message.includes('Too many requests')) {
              return 'Too many requests. Please try again later.';
            }
            return message === 'Invalid input'
              ? 'Please check the marked fields.'
              : 'Could not send your message. Please try again, or email me directly.';
          },
        },
        { success: { duration: 3000 } }
      );
    } catch (error) {
      logger.error('Error while submitting the form', error);
    } finally {
      setIsSending(false);
    }
  };

  return (
    <form className={`slab ${styles.form}`} onSubmit={handleSubmit}>
      <p className={styles.note}>All fields are required.</p>
      {FIELDS.map(({ label, ...field }) => {
        const error = errors[field.name];
        const errorId = `${field.name}-error`;
        const props = {
          className: 'field',
          maxLength: CONTACT_LIMITS[field.name],
          value: values[field.name],
          onChange: handleChange,
          onInvalid: handleInvalid,
          // Leaving a field empty is not a mistake yet; submitting it is
          onBlur: (e: React.FocusEvent<FieldElement>) => {
            if (e.currentTarget.value) showError(e.currentTarget);
          },
          disabled: isSending,
          required: true,
          'aria-invalid': Boolean(error),
          ...(error && { 'aria-describedby': errorId }),
        };

        return (
          <div key={field.name} className={styles.row}>
            <label htmlFor={field.name}>{label}</label>
            {'rows' in field ? (
              <textarea id={field.name} {...field} {...props} />
            ) : (
              <input id={field.name} {...field} {...props} />
            )}
            {error && (
              <p id={errorId} className={styles.error}>
                {error}
              </p>
            )}
          </div>
        );
      })}

      <button
        className='px-btn px-btn-theme'
        type='submit'
        disabled={isSending}
      >
        {isSending ? 'Sending…' : 'Send message'}
      </button>
    </form>
  );
}
