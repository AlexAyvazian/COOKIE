# COOKIE

Consciousness — frontend design preview, not the research engine.

## Preview

Serve the `site` directory locally, e.g. `python3 -m http.server 8000 --directory site`. Open `http://localhost:8000/`. Select the word **Consciousness** to enter the topic directory. NDE and ADC have separate hero pages.

The landing intentionally has no other visible content. Uses the platform's SF system font on Apple devices; other platforms use their native system fallback. Original Goodhandover effects are included in `vendor/` under MIT, with their bundled Three.js code. The original bundle is preserved in each vendor directory; `python3 build-preview.py` regenerates the customized browser bundles and page markup. The local CSS and visible hero text are separate from the effects.

The preview uses a cool blue/cyan/periwinkle palette, with no orange or dominant pink. The shader canvas is decorative and does not run research, calculate findings, or access personal data. It renders an initial still frame for reduced-motion settings and keeps the existing offscreen rendering pause. No real research data, model calls, or storage bindings are included; the existing research storage is untouched.

## Deployment

`site/` is a self-contained static artifact. Deploy it to a static host after design approval. The `vendor/` directory contains the original supplied sources and demo assets; do not serve that directory as the web root.
