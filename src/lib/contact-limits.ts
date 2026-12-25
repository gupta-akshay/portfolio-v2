/** Longest accepted contact form values, shared by the form and its API. */
export const CONTACT_LIMITS = {
  name: 100,
  email: 254,
  subject: 200,
  message: 5000,
} as const;
