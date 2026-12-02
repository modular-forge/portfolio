# Design

## Context

- Nine links go to other sites, in five templates: `ContactSection` (LinkedIn, GitHub),
  `SiteFooter` (LinkedIn, GitHub), `ProjectCard` (website, code), `ProjectDetail` (website, code)
  and `StoreBadges` (Google Play, App Store). The mail links and the language switcher stay as
  they are.
- `.claude/rules/angular.md`: external links with `target="_blank"` carry
  `rel="noopener noreferrer"` and use only `https://` URLs.
- Pages are prerendered and hydrated; adding DOM nodes from code after rendering risks hydration
  mismatches.

## Goals / Non-Goals

**Goals:**

- One place that defines how an external link behaves, so a new one cannot forget a part.
- No change to the visible text or layout.

**Non-Goals:**

- Detecting external links automatically from their URL at runtime.

## Decisions

### 1. `ExternalLink` directive

`src/app/layout/external-link/external-link.ts`: an attribute directive (`a[appExternalLink]`)
whose host bindings set `target="_blank"`, `rel="noopener noreferrer"` and
`aria-describedby="new-tab-note"`. Each of the nine anchors gets the attribute. Host bindings are
part of the prerendered HTML and hydrate without mismatch.

Alternatives: a wrapper component (`<app-external-link>`) changes the markup and the styles that
target `a`; adding a hidden `<span>` per link duplicates the same text nine times in the templates.

### 2. One hidden description

`app.html` gets `<span id="new-tab-note" hidden i18n>opens in a new tab</span>` once, after the
footer. An element referenced by `aria-describedby` is read even when hidden, so every external
link gets the same localized description without repeating it. The id is unique because the shell
renders once.

### 3. Tests

- A directive spec: target, rel and the description reference on a host anchor.
- A cross-page spec renders `Home` and `ProjectDetail` (a project with every kind of link) and
  checks that every `a[href^="http"]` has the three attributes and that no internal or `mailto:`
  link has `target`.
- The `App` spec checks the hidden note exists with its id.

## Risks / Trade-offs

- [A new external link without the directive] → The cross-page spec fails for links on the home
  page and the detail page, where every external link lives today.
- [Pop-up blockers] → Not triggered: the tab opens from a user's click on a real link.

## Migration Plan

Normal merge and deployment; rollback is a revert.
