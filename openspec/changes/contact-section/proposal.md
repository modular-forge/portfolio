# Proposal

## Why

The home page promises "how to reach me" and the site exists so that a recruiter can write to the
owner. The footer already has the address in small print; the approved canvas closes the home page
with a "Shall we talk?" section that makes writing the obvious next step.

## What Changes

- Add a "Contact" section at the end of the home page, reachable at `#contact`:
  - heading "Shall we talk?" / "¿Hablamos?";
  - one paragraph inviting the visitor to write with a job offer or a question about a project, with
    "job offer" emphasised;
  - the address `contacto@modular-forge.dev` as a large link that opens the mail client with the
    same pre-filled subject as the footer, and whose text can be copied;
  - "Also on LinkedIn and GitHub", linking to the profiles already used in the footer.
- Add "Contact" as the last link of the header's section navigation.
- The home introduction links "how to reach me" to the new section.
- With four section links the header row no longer fits at tablet width, so the inline navigation
  starts at the desktop breakpoint (64rem) instead of 48rem; below it, the menu button is used.

### Out of scope

- A contact form, a backend or any third-party service.
- A phone number, a postal address or any personal data beyond the public address and profiles.
- Reply-time promises or availability dates.

## Capabilities

### New Capabilities

- `contact`: the home page's contact section: invitation, the address as a mail link and the
  profile links.

### Modified Capabilities

- `site-shell`: the navigation links to all four sections, and the inline navigation starts at the
  desktop breakpoint.
- `home-page`: the introduction links to the contact section too.

## Impact

- Code: new `src/app/contact/contact-section/`, `SECTION_LINKS`, `Home`, the phone-menu breakpoint
  in `styles.scss` and `section-nav.scss`, `src/locale/messages.es.xlf`.
- Dependencies: none. Hosting and CI: no changes.
- Privacy: only the public address and the profiles the owner asked to publish.
