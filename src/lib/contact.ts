/**
 * Contract for the contact form, shared by the form and its route handler so
 * the browser's limits and the server's can't drift apart.
 */
export const CONTACT_LIMITS = { name: 100, email: 254, message: 5000 } as const;

export type ContactPayload = {
  name: string;
  email: string;
  message: string;
  /** Honeypot: hidden from people, so only bots ever fill it in. */
  contact_ref?: string;
};
