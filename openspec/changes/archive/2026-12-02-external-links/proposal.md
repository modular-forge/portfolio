# Proposal

## Why

A recruiter who follows a link to LinkedIn, GitHub, a project's website or a store leaves the
portfolio in the same tab and may not come back. The owner wants every link to another site to
open in a new tab, so the portfolio stays open where the visitor left it.

## What Changes

- Every link to another site opens in a new tab: the LinkedIn and GitHub links (footer and
  contact section), project websites and source code (cards and detail pages) and the store
  badges.
- Those links cannot control the portfolio's tab and send no referrer to the other site.
- Each of them tells assistive technology that it opens a new tab ("opens in a new tab" / "se abre
  en una pestaña nueva"), so the change of context is not a surprise.
- Links inside the site (sections, projects, the language switcher) and the email link keep opening
  where they are.

### Out of scope

- A visible icon next to external links (the canvas has none); it can come later with the design.
- Links inside future project descriptions (descriptions are plain text today).

## Capabilities

### New Capabilities

- `external-links`: how links to other sites behave across the site: new tab, isolation from the
  portfolio and the announcement for assistive technology.

### Modified Capabilities

None. The existing specs say where each external link is; this capability says how all of them
open.

## Impact

- Code: a small directive for external links, applied to the nine external links in five templates
  (contact section, footer, project card, project detail, store badges); one hidden description in
  the shell (`app.html`); `src/locale/messages.es.xlf`.
- Dependencies: none. CSP: unaffected (navigation is not governed by the policy).
