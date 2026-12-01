import { CONTACT_EMAIL, contactMailto } from './contact';

describe('contact', () => {
  it('uses the site contact address', () => {
    expect(CONTACT_EMAIL).toBe('contacto@modular-forge.dev');
  });

  it('builds a mailto link with the subject encoded', () => {
    expect(contactMailto('Hello from the site')).toBe(
      'mailto:contacto@modular-forge.dev?subject=Hello%20from%20the%20site',
    );
  });

  it('encodes characters that would break the query', () => {
    expect(contactMailto('Q&A ¿sí?')).toBe(
      'mailto:contacto@modular-forge.dev?subject=Q%26A%20%C2%BFs%C3%AD%3F',
    );
  });
});
