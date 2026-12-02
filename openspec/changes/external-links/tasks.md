# Tasks

## 1. Directive and note

- [ ] 1.1 Add `ExternalLink` (`a[appExternalLink]`: `target="_blank"`, `rel="noopener noreferrer"`, `aria-describedby="new-tab-note"`) with its spec first, and the hidden `#new-tab-note` ("opens in a new tab", localized) in `app.html` with an `App` spec check; verify both pass

## 2. Apply it

- [ ] 2.1 Write the cross-page spec first (home page and a project detail page with website, code and store links: every `a[href^="http"]` opens a new tab, is isolated and announced; internal and `mailto:` links have no `target`), then add `appExternalLink` to the nine external links in the contact section, footer, project card, project detail and store badges; extract and translate; verify the specs pass

## 3. Verification

- [ ] 3.1 Owner's browser check with `npm start`: LinkedIn, GitHub and a project's code link open in a new tab and the portfolio stays open; internal links and the email link behave as before; a screen reader (or the accessibility panel) announces "opens in a new tab" / "se abre en una pestaña nueva"
- [ ] 3.2 Run `npm run check`, `npm run test:ci` and `npm run build`; all three must pass

## Workflow follow-up

- PR, merge after the owner's OK, archive the change, close PF-12.
