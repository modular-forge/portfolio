# Design

## Context

- Home sections follow CLAUDE.md "Home sections". `contact.ts` already holds `CONTACT_EMAIL`,
  `contactMailto()`, `LINKEDIN_URL` and `GITHUB_URL`; the footer builds its `mailto:` with a
  localized subject.
- The section navigation switches from the menu button to the inline row at `48rem`
  (`section-nav.scss` and the phone rules in `styles.scss`). experience-section's design noted the
  breakpoint would need checking once four links exist.

## Goals / Non-Goals

**Goals:**

- One source for the address, the subject and the profile links (footer and section).
- The header stays on one row at every width with four links in either language.

**Non-Goals:**

- Copy-to-clipboard buttons, forms or any script beyond what exists.

## Decisions

### 1. Shared subject

The subject text moves from `SiteFooter` into `contact.ts` as `CONTACT_SUBJECT` (`$localize`,
same meaning and description, so its translation unit and ID stay the same), and
`CONTACT_MAILTO = contactMailto(CONTACT_SUBJECT)` is exported; footer and section use it.

### 2. Contact section

`ContactSection` (`src/app/contact/contact-section/`): `<section id="contact" class="home-section"
aria-labelledby>` with `h2` "Shall we talk?", the invitation paragraph (an `i18n` block with
`<strong>` around "job offer", in the shared `.section-heading` with `.section-intro`), the address as `<a class="email" [href]="mailto">` with the
address as text, in the display face at `--text-h2` with the thick peach underline of the canvas,
`overflow-wrap: anywhere` so it never overflows at 320 px, and a closing line "Also on
<a>LinkedIn</a> and <a>GitHub</a>." as one `i18n` block with two link placeholders. It uses the
heading part of the section pattern without an introduction column.

### 3. Navigation breakpoint

The inline navigation starts at `64rem` (the desktop breakpoint used elsewhere) instead of
`48rem`: in `section-nav.scss`/`styles.scss` the phone rules apply below `64rem`. At 768 px the
four Spanish labels ("Experiencia", "Formación", "Proyectos", "Contacto"), the toggle and the
switcher need about 760 px, more than the 728 px available. Alternative: shrink the gaps or the
font. Rejected: still too tight with Spanish labels and larger user font sizes.

### 4. Copy

- Heading: "Shall we talk?" / "¿Hablamos?"
- Paragraph: "If you have a **job offer** or a question about any of my projects, write to me." /
  "Si tienes una **oferta de trabajo** o una pregunta sobre alguno de mis proyectos, escríbeme."
- Closing line: "Also on LinkedIn and GitHub." / "También en LinkedIn y GitHub."
- Navigation label: "Contact" / "Contacto". Shown to the owner before commit.

## Risks / Trade-offs

- [The large address can be long for narrow screens] → `overflow-wrap: anywhere` and a fluid size;
  checked at 320 px.
- [Tablets now get the menu button] → Matches the phone layout already checked; one row at every
  width is the requirement.

## Migration Plan

Normal merge and deployment; rollback is a revert.
