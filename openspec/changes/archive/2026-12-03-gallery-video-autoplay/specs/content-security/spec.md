# Spec Delta

## MODIFIED Requirements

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
