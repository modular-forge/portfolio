# Tasks

## 1. Scene sources

- [x] 1.1 Review the owner's T-pose image of the blacksmith against the forge palette and the
      style of the footer scene before it goes to the 3D tool, and note any change in the prompt
- [x] 1.2 Rig the owner's blacksmith model with `scripts/forge-intro/rig.py` (design.md §2a) and
      receive the anvil (GLB). Check both generated models' licences for commercial use and
      redistribution, record the result in `public/forge-intro/README.md` and decide whether the
      sources can be committed (design.md, Open Questions)

## 2. Render

- [x] 2.1 Write `scripts/forge-intro/render.py` (design.md §2 and §3). Import the sources from a
      path argument and attach the hammer to the hand. Build the forge lighting, the glowing bar
      and the impact sparks, and set up the wide and tall cameras. Render one review still per
      framing at the third impact. The owner approves the stills before the full render
- [x] 2.2 Render both frame sets as WebP into `public/forge-intro/`, starting and ending at rest,
      and write `src/app/home/forge-intro/forge-intro.frames.ts` (frame count, the three impact
      frames, sizes). The script reports each set's weight and fails over the budget in
      design.md §3

## 3. Heading in three phrases

- [x] 3.1 Update `home.spec.ts` first:
      - the `h1` holds the three phrases in order and reads as one sentence in English and Spanish;
      - the third phrase carries the emphasis;
      - the heading is the page's only `h1`.

      Then split the headline into three `$localize` texts (design.md §5), run
      `npm run extract-i18n` and translate the new units in `messages.es.xlf` with the current
      Spanish wording

## 4. Intro scene

- [x] 4.1 Write the specs for the intro component first:
      - frames hidden from assistive technology and nothing focusable;
      - the prerendered still frame (`<picture>` with both framings and reserved size);
      - all three phrases visible with no player;
      - the player stays off without motion: reduced motion, `data-motion='paused'` and server
        rendering
- [x] 4.2 Write the specs for the frame player first: scroll progress to frame index, impact frames
      to `data-blow`, nearest loaded frame, framing by aspect ratio, and stopping when paused or
      hidden. Then implement the player (design.md §4)
- [x] 4.3 Implement the intro component with its styles. The sticky stage, the tall section only
      under `html.js` with motion allowed and not paused, the dark stage, the phrases placed
      off the scene per framing (design.md §5) in their colours, and the
      phrases shown up to `data-blow`. Place it in `Home` before the hero. Verify the specs from
      4.1 and 4.2 pass

## 5. Hero after the intro

- [x] 5.1 Keep the eyebrow, paragraph and photo in the hero (its heading moved to the intro in
      4.3, so the page keeps one `h1`), make the photo lazy without `fetchpriority`, and update
      `home.spec.ts` and the hero layout styles (home-page delta)

## 6. Integration

- [x] 6.1 Run `npm start` and go through `/en/` and `/es/`:
      - both themes at 320, 768 and 1440 px;
      - the phrases land on the blows, and scrolling back plays backwards;
      - the header links jump past the intro;
      - reduced motion, animations paused and JavaScript off show the still intro;
      - no horizontal scroll and no CSP errors;
      - the frame weight is within budget, the LCP is the still frame, and CLS is 0;
      - each phrase keeps 4.5:1 contrast on the impact frames.

      Fix what fails in the group that owns it

      Done, with one exception: the load-time CLS is not 0, but it predates this change (the live
      site has it too, from hydration of the lazy route) and is tracked as PF-23.
- [x] 6.2 Run `npm run check`, `npm run test:ci` and `npm run build`. All three must pass

## Workflow follow-up

- Run the `code-reviewer` agent on each task and commit after the owner's OK (CLAUDE.md "Commits and
  review").
- Redraw the footer forge scene in a separate change to match the finished character, reusing the
  workbench and the things made here from `scripts/forge-intro/props.py` (`workbench`,
  `made_things`), which the owner approved on this change's review stills (design.md §2b).
- Archive the change with `/opsx:archive` after the merge.
