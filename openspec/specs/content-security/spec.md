# content-security Specification

## Purpose
Defines the site's Content-Security-Policy and what the published pages must respect so they work
under it: which resources a browser may load and run, and how the policy is checked before it
reaches the server.

## Requirements

### Requirement: Site policy

The site SHALL have one Content-Security-Policy, kept in the repository, that allows scripts only
from the site's own origin, allows no plugins, no framing by other sites, no form submissions and
no `<base>` from another origin, loads styles, images, fonts and connections only from the site's
own origin (inline styles allowed), and allows frames only from `https://www.youtube-nocookie.com`
(the in-page video player).

#### Scenario: Policy values

- **WHEN** someone reads the policy in the repository
- **THEN** it is `default-src 'none'; script-src 'self'; style-src 'self' 'unsafe-inline';
  img-src 'self'; font-src 'self'; connect-src 'self'; frame-src https://www.youtube-nocookie.com;
  base-uri 'self'; form-action 'none'; frame-ancestors 'none'; object-src 'none'`

#### Scenario: Video player under the policy

- **WHEN** a visitor plays the anvil video on its detail page with the policy enforced
- **THEN** the player loads and the browser reports no policy violation

#### Scenario: Any other frame

- **WHEN** a page tries to frame any origin other than `https://www.youtube-nocookie.com`
- **THEN** the browser blocks it

### Requirement: Pages work under the policy

Every published page, in both languages and including the client-side fallback, SHALL work with
the policy enforced: the browser SHALL report no policy violation, and the theme toggle, the
language switcher, the section navigation and the phone menu SHALL keep working.

#### Scenario: Home page under the policy

- **WHEN** a visitor opens `/es/` with the policy enforced and uses the theme toggle and the menu
- **THEN** both work and the browser console shows no Content-Security-Policy violation

#### Scenario: Project not found under the policy

- **WHEN** a visitor opens `/en/projects/anvi`, served from the client-side fallback, with the
  policy enforced
- **THEN** the "project not found" page renders and no violation is reported

### Requirement: No executable inline scripts

No published page SHALL contain an executable inline script or an inline event handler attribute.
Data blocks that browsers do not execute (`type="application/json"`) are allowed.

#### Scenario: Build with an inline script

- **WHEN** a change makes a page include an inline `<script>` or an `onclick` attribute
- **THEN** `npm run build` fails and names the page and the offending element

### Requirement: Same-origin resources only

No published page SHALL load a script, stylesheet, font or image from another origin. Links that
navigate elsewhere (such as LinkedIn or GitHub) are allowed.

#### Scenario: Build with an external resource

- **WHEN** a change makes a page load a stylesheet or image from another origin
- **THEN** `npm run build` fails and names the page and the resource

### Requirement: Policy checked locally

The local production server (`npm start`) SHALL send the policy as a `Content-Security-Policy`
header with every page, so pages can be checked under it before deployment.

#### Scenario: Local header

- **WHEN** someone runs `npm start` and requests `/es/`
- **THEN** the response carries the repository's policy in its `Content-Security-Policy` header
