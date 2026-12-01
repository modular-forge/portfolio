/** Address visitors write to. Shown as link text so it can be copied. */
export const CONTACT_EMAIL = 'contacto@modular-forge.dev';

/** `mailto:` link to {@link CONTACT_EMAIL} with a pre-filled, URL-encoded subject. */
export function contactMailto(subject: string): string {
  return `mailto:${CONTACT_EMAIL}?subject=${encodeURIComponent(subject)}`;
}
