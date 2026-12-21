# Nasdaq 50 — extracted frontend reference

Retrieved live from the original public site on 2026-12-20 (Pacific time). This is a source inventory and architectural reference for replacing the temporary Consciousness research directory after its existing ripple transition. No production or preview assets were changed.

## Verified public responses

| Resource | HTTP | Returned text characters | Server ETag |
|---|---:|---:|---|
| [Rendered HTML](https://www.nasdaq50.com/) | 200 | 135397 | `c2894db166ca742abe6e171597a3e958:1642694474.833038` |
| [main.js](https://www.nasdaq50.com/main.js) | 200 | 11842 | `7747398a1b7fa5aa54ad153a7e80fdba:1642694474.814525` |
| [1.bundle.js](https://www.nasdaq50.com/1.bundle.js) | 200 | 678175 | `9e1ba8c65f07e7d285f1ea1540dc78d3:1643755024.878965` |

The HTML explicitly loads both application scripts. Both JavaScript URLs returned JavaScript, not HTML errors. Values above are response text character counts from extraction, not measured original wire-byte sizes.

## Observed in compiled code

- Webpack module bootstrap and split application bundle.
- Vue, Vue Router, Splide, clipboard.js, glMatrix symbols.
- WebGL GLSL shader code including noise functions and vertex-position output.
- Timeline, story, particle, navigation, filter, and connections terms. These are observed code markers, not proof that each feature has been isolated into a reusable module.
- No independently verified repository or permission for the custom Nasdaq application code.

## Reusable pre-coded dependencies

License headers confirmed within the public application bundle:

| Component | Version in bundle | License in bundle | Official source |
|---|---|---|---|
| Vue | 2.6.12 | MIT | https://github.com/vuejs/vue |
| Vue Router | 3.4.9 | MIT | https://github.com/vuejs/vue-router |
| Splide | 2.4.20 | MIT | https://github.com/Splidejs/splide |
| clipboard.js | 2.0.6 | MIT | https://github.com/zenorocha/clipboard.js |
| Ashima WebGL noise | Header dated 2011-08-22 | MIT | https://github.com/ashima/webgl-noise |

The exact versions above document the reference; choose maintained compatible releases for new code where appropriate. The Ashima shader code is a reusable basis for organic motion, not the entirety of Nasdaq's particle renderer.

## Design source and implementation scope

- [Makemepulse project case study](https://www.makemepulse.com/case-study/nasdaq-50th-anniversary/) confirms an interactive real-time 3D chronology.
- [NanoGL documentation](https://www.nanogl.com/) and [starter](https://github.com/makemepulse/nanogl-starter) are public, separately offered framework resources. Check their package-specific licenses before use; the live-bundle audit did not verify that the site imports NanoGL by package name.
- Use the structural idea of navigable topic space, connections, selection and drill-down, with the project's original iridescent blob effects, palette, and typography.
- Retain the one-word landing page, mesh and ripple. The Flash transition remains deferred until topic-card navigation.
- No proprietary Nasdaq bundle or site imagery is redistributed into this public repository. No design implementation or deployment has been made by this documentation step.
