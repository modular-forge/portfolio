# Design

## Context

- `ProjectGallery` (from `project-gallery`) has a `selected` signal. The viewer shows either a
  video link (an `<a appExternalLink>` to `youtu.be`) or a screenshot, and the strip is a list of
  `<button aria-current>`.
- The policy (`scripts/csp.mjs`) has `default-src 'none'` and no `frame-src`, so any iframe is
  blocked today. `check-csp.mjs` scans the prerendered HTML for `iframe` tags with another origin.
  An iframe created at runtime is not in that HTML.
- Hydration runs without event replay, and the site prerenders every route. Timers and
  `matchMedia` must not run during prerender.
- Angular sanitizes `<iframe [src]>` as a resource URL. A value from a template binding needs
  `bypassSecurityTrustResourceUrl`, which `.claude/rules/angular.md` forbids today (decision 1
  adds a narrow exception).
- The projects carousel already uses decorative inline SVG arrows (`projects-carousel.html`), the
  `.visually-hidden` utility and a 24×24 px target rule.

## Goals / Non-Goals

**Goals:**

- Nothing from YouTube loads until the visitor asks for the video (privacy and performance).
- The policy gains exactly one source, `frame-src https://www.youtube-nocookie.com`.
- The automatic change can never surprise a visitor who is reading, using the keyboard or asking
  for reduced motion.

**Non-Goals:**

- The YouTube IFrame API (it needs YouTube's script on the page). The player is a plain iframe.
- Live-region announcements of the current item (see Risks).
- Swipe on the viewer.

## Decisions

### 1. Embedding the player with `bypassSecurityTrustResourceUrl`

The play control is a `<button>` in the viewer. On activation the component does the following:

1. Takes the video id from the data URL (`https://youtu.be/<id>`). It accepts the id only if it
   matches `^[A-Za-z0-9_-]{11}$`; otherwise it does not embed, and the "Watch on YouTube" link
   remains the way to the video.
2. Builds `https://www.youtube-nocookie.com/embed/<id>?autoplay=1&rel=0`. The origin is a constant
   in the code; only the validated id is interpolated.
3. Marks that URL as trusted with `DomSanitizer.bypassSecurityTrustResourceUrl` and stores it in a
   `playing` signal.
4. The template renders the iframe only while that signal is set (`@if`). The iframe gets these
   attributes:
   - `[src]`;
   - `title` (an i18n text, "Video player: {name}");
   - `allow="autoplay; encrypted-media; picture-in-picture; fullscreen"` (it grants fullscreen, so
     the legacy `allowfullscreen` is left out: browsers warn that `allow` takes precedence);
   - `referrerpolicy="strict-origin-when-cross-origin"`, because YouTube embeds refuse to play
     without the embedding origin as referrer, whatever `Referrer-Policy` the hosting sends.
5. Focus moves to the iframe after it renders, so keyboard users land in the player. The play
   button is gone by then.

Why the bypass is acceptable here: the sanitizer protects a resource URL that could carry visitor
or remote input (`javascript:`, an attacker's frame). This URL has a constant origin and an id that
is validated and comes from typed data in this repository. The policy also allows frames only from
that origin, so a mistake would still be blocked by the browser. The owner chose the documented
Angular API over a workaround that skips the same check less visibly.

- `.claude/rules/angular.md` gets a narrow exception: `bypassSecurityTrustResourceUrl` only for a
  URL built from a constant origin and validated parts of repository data, in one function with a
  comment, and never for visitor or remote input.

Alternatives considered:

- Creating the iframe with `Renderer2`. It has the same effect but hides the decision from review
  and from a search for `bypassSecurityTrust`, so the owner rejected it.
- A static `<iframe>` with `loading="lazy"`. It sends requests to YouTube on page load, which the
  spec forbids.
- A self-hosted MP4. The owner rejected it: the file is 9 MB and would sit in the public
  repository.

When the visitor picks another item, `playing` is cleared and the iframe is removed, so the video
stops.

### 2. The play control and the "Watch on YouTube" link

- The viewer's video item becomes a `<button type="button">`. It wraps the thumbnail, whose `alt`
  names the button, and the decorative play icon.
- The video's description in the data changes from "Play … on YouTube (1:17)" to "Play the anvil
  demo video (1:17)" / "Reproducir el vídeo de demostración de anvil (1:17)", because the button no
  longer leaves the page.
- A "Watch on YouTube" `appExternalLink` sits in a control row under the viewer whenever the video
  is current. It is in the prerendered HTML, so the video can still be watched before hydration
  and if the player is blocked (for example, while the hosting still sends the old policy).

### 3. Arrows

- Two `<button>`s are absolutely positioned at the vertical centre of the viewer's left and right
  edges, inside a `position: relative` wrapper. They carry inline SVG arrows drawn like the
  carousel's, with `.visually-hidden` names ("Previous item" / "Next item", translated).
- They appear after the viewer in DOM order, so the reading order is viewer, arrows, then strip.
- A control row under the viewer holds only the "Watch on YouTube" link, shown while the video is
  current.
- `next()` and `previous()` wrap with modulo over `items().length` and mark the change as a visitor
  interaction (decision 4).
- Each button is a 2.75rem circle on `--color-bg` with an `--color-ink` border. That gives contrast
  over both the dark screenshots and the player, and keeps the target well above 24 px.

### 4. Automatic change: one state signal

`autoplay = signal<'off' | 'running' | 'stopped'>('off')`.

- **`'off'`** is the initial state during prerender and hydration, so nothing differs between the
  server and the client. In `afterNextRender`, the state becomes `'running'` unless
  `matchMedia('(prefers-reduced-motion: reduce)')` matches (then `'stopped'`) or there is only one
  item.
- **Timer.** A `setInterval` of 4000 ms starts in `afterNextRender` and is cleared through
  `DestroyRef`. On each tick, it calls `advance()` when the state is `'running'` and the gallery is
  not held. A plain interval is enough: after the gallery is released, the next change comes at the
  next tick.
- **Held.** A `held` signal is true while the pointer is over the host (`pointerenter` /
  `pointerleave`) or focus is inside it (`focusin` / `focusout` with `relatedTarget` outside the
  host). Host listeners are set in `host: {}`, which needs no inline handler and is safe under the
  policy.
- **Visitor interaction.** Picking a thumbnail, using an arrow or playing the video sets
  `'stopped'` and clears the timer. In the code these are `choose()`, `step()` and `play()`; the
  automatic change uses an internal `tick()` (through `move()`), which does not stop the rotation.
- **No pause button.** The owner decided against it. Choosing any item or arrow stops the rotation
  for good, and hover or focus pause it. That is the mechanism WCAG 2.2.2 asks for, and the
  gallery stays free of an extra control.
- **No announcements.** There is no live region, as the spec asks. A screen reader user who moves
  into the gallery holds it anyway (focus pauses the rotation).

Alternative considered: `setTimeout` restarted after each change, which would give a full 4 s after
every release. It adds bookkeeping for a difference the spec does not require.

### 5. Clickable cover on the card

The card wraps `<app-project-cover>` in `<a class="cover-link" [routerLink]="['/projects', slug]"
tabindex="-1" aria-hidden="true">`. Pointer and touch users get a large target. Keyboard and screen
reader users keep the single "View project {name}" link, as the spec requires.

Alternative considered: stretching the existing link's `::after` over the cover. The link sits far
from the cover in the card's flow, so this needs fragile positioning, and it interferes with the
carousel's snap and scroll-driven effects.

### 6. anvil's cover

`cover: { image: 'projects/anvil/03-panel-960.webp', alt: <the 03-panel description>, width: 960,
height: 600 }`. The `-960` file is enough for a card (the cards are at most about 30rem wide) and
already exists. The `ProjectCover` component is unchanged.

### 7. Policy and docs

- `scripts/csp.mjs` gains `['frame-src', 'https://www.youtube-nocookie.com']` after `connect-src`.
  The spec scenario lists the full value in that order.
- `check-csp.mjs` is unchanged: no prerendered page contains an iframe.
- `CLAUDE.md` ("Hosting constraints") and `README.md` get one line each about the frame source. The
  PR states that the hosting header must be updated when it ships.

## Risks / Trade-offs

- [The hosting still sends the old policy after deploy] → The player is blocked, but the "Watch on
  YouTube" link keeps the video reachable. The PR and the anvil item call out the header update.
- [YouTube changes its embed requirements (referrer, parameters)] → The fallback link is always
  there. The only coupling is the iframe attributes, kept in one function.
- [`bypassSecurityTrustResourceUrl` turns off the sanitizer for one value] → A constant origin
  plus a validated id from repo data, in one commented function covered by a spec, and the policy
  allows only that origin. The rule's exception is narrow (decision 1).
- [The automatic change distracts readers] → It pauses on hover and focus, stops on any choice and
  never runs with reduced motion.
- [Without a pause button, touch and screen-magnifier users can stop the rotation only by choosing
  an item] → On touch, the hover hold lasts only while the finger is down. Choosing a thumbnail or
  an arrow stops it for good, and the visitor sees the item they chose. The owner accepted this
  instead of an extra control.
- [Arrows over the player cover part of YouTube's own controls] → They sit at mid-height on the
  edges, while YouTube's controls are along the bottom and top. This is checked in the browser
  task.

## Migration Plan

1. Merge and deploy as usual.
2. Update the hosting's `Content-Security-Policy` header to the new value from `scripts/csp.mjs`.
   The order does not matter for the browser, but the value should match exactly.
3. Rollback: revert the PR. The old header still works with the old code.
