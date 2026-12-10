# Forge intro frames

The home page's intro: a blacksmith strikes the anvil three times, played by scroll. Each folder
holds one framing's frame sequence as WebP (`wide/` 1280×720, `tall/` 540×960), named by frame
number (`000.webp` …). They are rendered by `scripts/forge-intro/render.py` (with `rig.py` and
`props.py`) in Blender; the OpenSpec change `blacksmith-hero-intro` explains the technique, the
budget and the fallbacks. This file is not deployed (`angular.json` excludes it from the assets).

The footer's scene in `public/forge-scene/` (one transparent WebP per piece, theme and density) is
rendered from the same sources by `scripts/forge-intro/footer.py` (OpenSpec change
`footer-forge-render`), so the sources and licences below cover it too.

## Sources and licences

Checked on 2026-12-10.

- **Character image of the blacksmith, and reference images of the anvil and the other props:**
  generated with Nano Banana in Google Gemini / AI Studio.
  - Terms checked: Google Terms of Service (<https://policies.google.com/terms>), whose "Content in
    Google services" section says Google won't claim ownership of content users generate. No
    attribution is required.
  - The same terms forbid presenting generative AI content as made by a person: this README states
    the origin.
- **3D models of the blacksmith and the anvil (GLB):** generated with Microsoft TRELLIS, through
  its Hugging Face demo.
  - Terms checked: the model cards of TRELLIS (<https://huggingface.co/microsoft/TRELLIS-image-large>)
    and TRELLIS.2 (<https://huggingface.co/microsoft/TRELLIS.2-4B>), both under the MIT License.
- **Rig, hammer-blow animation, hammer, tongs, forge, tub, workbench, lighting and sparks:** made
  by the scripts in `scripts/forge-intro/`, part of this repository.

No restriction was found that prevents commercial use or redistribution of the rendered frames, and
no visible credit is required.

The source images and models are not committed: they are large binaries that only the render
needs, so the render takes their paths as arguments and only the rendered frames are committed.
