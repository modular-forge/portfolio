# Tasks

## 1. Contact section

- [x] 1.1 Move the mail subject to `contact.ts` (`CONTACT_SUBJECT`, same `$localize` meaning and description, and `CONTACT_MAILTO`), switch `SiteFooter` to it; verify the contact and footer specs pass and `extract-i18n` adds no unit
- [x] 1.2 Add `ContactSection` with a spec first (`h2` "Shall we talk?", `id="contact"`, paragraph with "job offer" in `strong`, the address as the text of the `mailto:` link with the subject, LinkedIn and GitHub links with the shared URLs, no other channel) and its styles from the design notes; verify the spec passes
- [x] 1.3 Place it in `Home` after the projects, link "how to reach me" in the introduction to `#contact`, add `contact` to `SECTION_LINKS`, update the home, navigation and header specs, extract and translate; verify they pass

## 2. Navigation breakpoint

- [x] 2.1 Move the inline navigation breakpoint from `48rem` to `64rem` in the phone rules of `styles.scss` (the only rule that uses it); verify Stylelint passes

## 3. Verification

- [x] 3.1 Owner's browser check with `npm start` on `/es/` and `/en/` at 320, 390, 768, 1024 and 1440 px in both themes: contact section and its large address without overflow, mail link opens the mail client with the subject, four navigation links (menu below 1024 px), header on one row, no horizontal scroll
- [ ] 3.2 Update CLAUDE.md (contact rules: the section, shared subject and profile links) and run `npm run check`, `npm run test:ci` and `npm run build`; all three must pass

## Workflow follow-up

- PR, merge after the owner's OK, archive the change, close PF-8.
