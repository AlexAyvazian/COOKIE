# History of Consciousness / extracted visual engine

Source: Alex's supplied `01-nasdaq50-design-engine.zip`, with permission stated by Alex. The original extracted WebGL code is reused, not a replacement visual engine.

- `site/assets/nasdaq/1.bundle.js` adapts the extracted Webpack application.
- Original classes `Eu` (timeline), `Pl` (hotspots), `Qo` (fireflies), `Ho` (bokeh), `bo` (gradient), `Jd` (bubble), `Vd` (bubble particle texture), `Yd` (binary geometry), and the combined bubble vertex and fragment shader modules remain the source of the visual effects.
- The original geometry and texture assets are byte-identical to the capture. The bubble shader and particle texture modules were not rewritten. Each portal uses the same original renderer with its own viewport, animation phase, and existing research topic URL.
- The original company-specific header, menu, cookie banner, external tracking scripts, footer and accessible/about routes were removed from the mounted experience. The original soundtrack and two short sound effects, together with the original sound control, are restored. The two short MP3 files are byte-identical. The original 192 kbps ambient recording is re-encoded at 128 kbps to meet the deployment connector’s single-request size limit; its recording and duration are unchanged; the company logo remains removed.
- `history-content.json` contains 56 source-linked historical entries, including 17 from 2026 through December 18. Dates for ancient periods are approximate and the events are not a comprehensive world history. The data is separate from the topic links.
- The existing landing, ripple, research topic pages and underlying research data remain unchanged.
- To reproduce the adapted source from the provided archive, extract it, then run `python adapt-history.py /path/to/extracted/build`. The normal `build-preview.py` script no longer overwrites the adapted history route.
