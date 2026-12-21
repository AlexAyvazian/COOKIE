# COOKIE

Consciousness — frontend design preview, not the research engine.

## Preview

Serve the `site` directory locally, e.g. `python3 -m http.server 8000 --directory site`. Open `http://localhost:8000/`. Select the word **Consciousness** to enter the topic directory. The topic directory contains 12 individually navigable research pages; see `topics.json` for their titles, descriptions and distinct hero settings.

The landing intentionally has no other visible content. Uses the platform's SF system font on Apple devices; other platforms use their native system fallback. Original Goodhandover effects are included in `vendor/` under MIT, with their bundled Three.js code. The original bundle is preserved in each vendor directory; `python3 build-preview.py` regenerates the customized browser bundles and page markup. The local CSS and visible hero text are separate from the effects.

The landing uses all five user-supplied mesh colors, exactly: c1 #01efac, c2 #01cbae, c3 #2082a6, c4 #524096, c5 #5f2a84, speed 1.48, swirl 3, grain 0. The original mesh shader uses five evenly distributed rotating color points, a strong radial swirl with a bounded turbulent noise warp, stronger local color weighting, and explicit linear-to-sRGB output in `landing-mesh.frag` so the selected palette remains distinct. Topic heroes use the original Oil Slick, Pearl and Lava presets in different proportions, poses and motion settings. Lava has restrained amber/orange highlights; pink is not a dominant design color. These are variations of the supplied pre-coded effect, not three independently built engines. The shader canvas is decorative and does not run research, calculate findings, or access personal data. It renders an initial still frame for reduced-motion settings and keeps the existing offscreen rendering pause. No real research data, model calls, or storage bindings are included; the existing research storage is untouched.

## Page transitions

- Active: [Animacious Ripple Transition](https://animacious.com/ripple-transition), page mode, from the landing title into the topic directory only. The original canvas ripple painter is in `site/assets/effects/ripple.js`, with native navigation and animation scheduling, a #2082a6 accent, 700 ms per phase, and reduced-motion bypass.
- Bookmarked for a future design step: [Animacious Flash Transition](https://animacious.com/flash-transition), for topic-card → individual research topic navigation. Not implemented yet.

## Deployment

`site/` is a self-contained static artifact. Deploy it to a static host after design approval. The `vendor/` directory contains the original supplied sources and demo assets; do not serve that directory as the web root.
