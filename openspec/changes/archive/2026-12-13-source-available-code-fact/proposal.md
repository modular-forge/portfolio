# Proposal

## Request

> Yes [to option 1: "Add a third value, 'Source available' / 'Código disponible', according to
> each project's licence. It is a separate change in `ProjectFacts`, i18n, tests and the spec."]

> Yes [to: "Shall I start `/opsx:propose` for PF-34 with ci-web as 'Source available'?"]

(English translation of the user's replies, with the questions they answered in brackets.)

## Why

The facts strip says "Open source" for every project with a public code link. claude-harness is
under PolyForm Shield 1.0.0, which its README calls source-available and not open source, and
ci-web has no licence, so the strip states something their licences contradict.

## What Changes

- Each project with a public code link declares whether its code is open source or only source
  available.
- The "Code" fact reads "Open source" ("Código abierto") for an open source project, "Source
  available" ("Código disponible") for a project whose code is public without an open source
  licence, and "Private" ("Privado") for a project without a code link, as today.
- anvil is open source (MIT); ci-web (no licence) and claude-harness (PolyForm Shield 1.0.0) are
  source available.

## Out of scope

- Naming the licence itself on the page, or linking to it.
- Giving ci-web a licence: that is decided in its own repository.
- Any other fact of the strip, the eyebrow or the links of a project.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- `projects`: the "Project facts strip" requirement gains the "Source available" value of the
  "Code" fact.

## Impact

- `src/app/projects/project.ts` (data model), `projects.data.ts` (anvil, ci-web, claude-harness),
  `project-facts/` (template and spec), `projects.data.spec.ts`, `src/locale/messages.xlf` and
  `messages.es.xlf`, and the project fields in `CLAUDE.md`.
- No new dependency, route or service.
