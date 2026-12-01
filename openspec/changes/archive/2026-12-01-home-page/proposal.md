# Proposal

## Why

The site still shows Angular's generated placeholder page, so a recruiter who opens
modular-forge.dev learns nothing about its owner. The approved Claude Design canvas (PF-1) defines
the home page and the shell every page shares; this change builds the first slice of it, so the
site says who I am and what kind of job I am looking for, in English and Spanish, in both themes.

## What Changes

- Remove Angular's placeholder from the shell and add a home page as the site root route (`/en/`,
  `/es/`), prerendered in both locales.
- Add the shared shell from the design: a header with the `modular·forge` brand (link to the home
  page), the language switcher and a light/dark theme toggle; a `<main>` for the routed page; and a
  footer with `© <year> modular-forge` and the contact address as a `mailto:` link.
- Restyle the language switcher as the design's two-cell `ES | EN` control: the current language is
  shown as the selected cell, the other one is the link to the same page in that language.
- Add a theme toggle that switches between light and dark and remembers the choice in the browser
  (`localStorage`), applied before the first paint by a small same-origin script in `<head>` so the
  page never flashes the wrong theme. Without a stored choice, the system preference still rules.
- Build the home hero: eyebrow (`Orihuela, Spain · remote or hybrid`), the display headline
  ("I build mobile and full-stack apps with Angular, *from idea to store.*") with words that rise
  into place, the lead paragraph that introduces me by name and says what job I am looking for, and
  my photo cropped to 4:5 in the design's offset peach frame. Desktop puts text and photo side by
  side; phones stack them.
- Ship the photo as optimized, metadata-free image files under `public/`, generated once from the
  original; the original JPEG is not published as is.
- Page title and meta description of the home page name me and my role, in both languages.

### Out of scope

- The section navigation (Experience, Education, Projects, Contact) and the phone menu button: each
  link arrives with its section (PF-5, PF-6, PF-7, PF-8), so the header never links to a section that
  does not exist. Until then the lead paragraph mentions projects and contact as plain text.
- The sections themselves (experience, education, projects, contact) and the project detail page.
- Fixing the dark-theme surface colour (`#0c2050` in the design): no surface is used yet; PF-7
  adjusts it with the project cards.
- The Content-Security-Policy itself (PF-9); this change only keeps the site compatible with a
  `script-src 'self'` policy.

## Capabilities

### New Capabilities

- `site-shell`: the header and footer every page shares: brand link, header controls, footer
  contents, and the landmarks that frame the routed page.
- `home-page`: what the home page presents: the hero's eyebrow, headline, introduction and photo,
  its layout on desktop and phone, and its page metadata.

### Modified Capabilities

- `visual-theme`: the "theme can be forced" requirement becomes a visible theme toggle that
  overrides the system preference, remembers the choice in the browser and applies it before the
  first paint.
- `site-localization`: the language switcher becomes a two-cell control that shows the current
  language and links to the other; the link keeps naming its language in that language for
  assistive technology.

## Impact

- Code: `src/app/app.html`, `app.scss`, `app.ts` (shell), `app.routes.ts` (home route), new
  `src/app/home/` and `src/app/layout/` components (header, footer, theme toggle), the language
  switcher template and styles, `src/index.html` (theme script), `public/theme-init.js` (new),
  page metadata copy, `src/locale/messages.es.xlf`.
- Assets: optimized portrait images in `public/`; the source `public/photo.jpg` is removed from the
  published files.
- Dependencies: none. Angular covers routing, i18n, `NgOptimizedImage` and the toggle; the images
  are generated once outside the build.
- Hosting and CI: no changes. The new script is a static same-origin file in each locale folder.
- Privacy: the only stored data is the theme choice (`light` or `dark`) in the visitor's own
  browser; nothing is sent anywhere. The CV's phone, personal email and address are not published.
