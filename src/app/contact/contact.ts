/** Address visitors write to. Shown as link text so it can be copied. */
export const CONTACT_EMAIL = 'contacto@modular-forge.dev';

/** `mailto:` link to {@link CONTACT_EMAIL} with a pre-filled, URL-encoded subject. */
export function contactMailto(subject: string): string {
  return `mailto:${CONTACT_EMAIL}?subject=${encodeURIComponent(subject)}`;
}

/** The owner's LinkedIn profile, as in the CV. */
export const LINKEDIN_URL: `https://${string}` =
  'https://www.linkedin.com/in/jes%C3%BAs-garc%C3%ADa-p%C3%A9rez-47b2941b3/';

/** The modular-forge organisation on GitHub, to browse beyond the projects on the site. */
export const GITHUB_URL: `https://${string}` = 'https://github.com/modular-forge';
