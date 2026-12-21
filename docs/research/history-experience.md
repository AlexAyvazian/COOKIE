# History of Consciousness / extracted visual engine

Source: Alex's supplied `01-nasdaq50-design-engine.zip`, with permission stated by Alex. The original extracted WebGL code is reused, not a replacement visual engine.

- `site/assets/nasdaq/1.bundle.js` adapts the extracted Webpack application.
- Original classes `Eu` (timeline), `Pl` (hotspots), `Qo` (fireflies), `Ho` (bokeh), `bo` (gradient), `Jd` (bubble), `Vd` (bubble particle texture), `Yd` (binary geometry), and the combined bubble vertex and fragment shader modules remain the source of the visual effects.
- The original geometry and non-audio texture assets are byte-identical to the capture. The bubble shader and particle texture modules were not rewritten. Each portal uses the same original renderer with its own viewport, animation phase, and existing research topic URL.
- The original company-specific header, menu, cookie banner, audio recordings, external tracking scripts, footer and accessible/about routes were removed from the mounted experience. A short silent audio asset preserves the original audio analyser's initialization without using the original recordings.
- `history-content.json` contains initial source-linked historical entries. Dates for ancient periods are approximate and the events are not a comprehensive world history. The data is separate from the topic links.
- The existing landing, ripple, research topic pages and underlying research data remain unchanged.
- To reproduce the adapted source from the provided archive, extract it, then run `python adapt-history.py /path/to/extracted/build`. The normal `build-preview.py` script no longer overwrites the adapted history route.
