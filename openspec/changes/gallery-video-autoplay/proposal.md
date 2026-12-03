# Proposal

## Why

The gallery that `project-gallery` added sends visitors to YouTube to watch the demo and only
moves when they pick a thumbnail. The owner wants to keep them on the portfolio: the video should
play in the page, and the gallery should move on its own and have arrows like a store page. On the
home page, anvil still shows a typographic cover even though it now has screenshots.

## What Changes

- **Video in the page.** Activating the video thumbnail in the viewer replaces it with the YouTube
  player, embedded from `youtube-nocookie.com`, which starts playing. Nothing is requested from
  YouTube until the visitor activates it. A "Watch on YouTube" link stays available. This replaces
  the earlier rule that the video is never embedded.
- **Content-Security-Policy.** The policy gains `frame-src https://www.youtube-nocookie.com`, the
  only new source. The hosting must send the new value as well (see Impact).
- **Arrows.** Previous and next buttons sit on the left and right edges of the viewer. They loop
  from the last item to the first and back, and are named in both languages.
- **Automatic change.** The viewer moves to the next item every 4 seconds.
  - It pauses while the pointer or keyboard focus is inside the gallery.
  - It stops for good once the visitor picks a thumbnail, uses an arrow or plays the video; that
    is the way to stop it, with no separate pause button.
  - It never starts when the visitor asks for reduced motion.
- **anvil cover on the home page.** The anvil card shows the board-with-detail-panel screenshot
  as its cover, with a description in both languages.
- **Clickable covers.** On every card, the cover links to the project's detail page.

## Out of scope

- Self-hosting the video file, or embedding from another video host.
- Changing how many items the gallery has, the strip's layout or the 16:10 viewer frame.
- Swipe gestures on the viewer.
- Screenshots as covers for ci-web and Dianto (no material yet).
- Configuring the hosting: the new header value is applied outside this repository.

## Dependencies

None. The embed is a plain `<iframe>` in the component's template. The timer and arrows use Angular
signals and DOM APIs only. Nothing is added to `package.json`.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- `projects`:
  - the video plays in the page instead of only on YouTube;
  - new requirements for the viewer's arrows and its automatic change (hover, focus and
    reduced-motion rules);
  - the card's cover links to the detail page;
  - anvil's card shows a screenshot cover.
- `content-security`: the site policy allows frames from `https://www.youtube-nocookie.com` and
  nothing else new. Pages still load no script, style, font or image from another origin.

## Impact

- `scripts/csp.mjs`: one new directive. **The hosting's `Content-Security-Policy` header must be
  updated to the new value when this ships.** Until then, the in-page player is blocked in
  production; the "Watch on YouTube" link still works.
- `src/app/projects/project-gallery/`: player embed, arrows, timer, spec and styles.
- `.claude/rules/angular.md`: a narrow exception for `bypassSecurityTrustResourceUrl` on URLs built
  from a constant origin and validated parts of repository data.
- `src/app/projects/project-card/`: cover wrapped in a link to the detail page.
- `src/app/projects/projects.data.ts`: anvil's `cover` becomes the `-960` panel screenshot.
- `src/locale/messages.es.xlf`: names of the arrows, the player's title and
  "Watch on YouTube".
- `CLAUDE.md` (hosting constraints) and `README.md`, if they quote the policy.
