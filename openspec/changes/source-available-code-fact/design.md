# Design

## Context

`ProjectFacts` decides the "Code" value from `project.links.code` alone: present means "Open
source", absent means "Private". `links.code` is also read by the card's and the detail page's link
lists, which must not change. Data rules that tie two fields together (a store link and its
platform, for example) are checked in `projects.data.spec.ts`, not by the compiler.

## Goals / Non-Goals

**Goals:**

- The kind of public code is a field of the project's data, so adding a project stays a data-only
  change.
- Forgetting it, or giving it to a project without a code link, fails the unit tests.

**Non-Goals:**

- Modelling individual licences (MIT, PolyForm Shield…): only the two kinds the strip shows.

## Decisions

- **A `licence` field on `Project`, typed `ProjectLicence = 'open-source' | 'source-available'`,
  optional.** It sits beside `links` instead of inside it, so `links.code` keeps its URL type and
  the link lists are untouched.
  - Alternative: turn `links.code` into `{ url, licence }`. Rejected: it changes every reader of
    the link for a fact only the strip uses.
  - Alternative: a discriminated type that makes `licence` required exactly when `links.code` is
    set. Rejected: it complicates `Project` for one pair of fields; the data spec already checks
    rules of this shape.
- **Rule checked in `projects.data.spec.ts`:** a project has `licence` if and only if it has
  `links.code`.
- **`ProjectFacts` reads `licence`:** `open-source` → "Open source", `source-available` → "Source
  available", absent → "Private". The existing units keep their source text and meaning, so their
  ids and Spanish translations stay; only the new "Source available" unit needs a translation.

## Risks / Trade-offs

- [A project with a code link but no `licence` would compile] → the data spec fails, and CI runs
  the unit tests on every pull request before it can be merged.
