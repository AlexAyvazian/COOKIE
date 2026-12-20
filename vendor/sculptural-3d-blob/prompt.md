Build a "3D Blob Animation" effect for my website.

What it does: A Three.js iridescent blob: ShaderMaterial on a high-detail icosahedron; vertex shader displaces along normals with animated 3D noise plus a Gaussian bulge toward the pointer direction, recomputing normals by finite differences; fragment shader fresnel → cosine palette (oil/pearl/lava) + specular. Wobble, detail, speed, pointer pull and palette configurable; headline overlay.

Settings to expose as variables (with these ranges):
- Wobble: 0 to 0.8 (default 0.2)
- Wobble detail: 0.5 to 5 (default 1.2)
- Speed: 0 to 2 (default 0.5)
- Pointer pull: 0 to 1.5 (default 0.6)
- Sheen: options Oil slick, Pearl, Lava (default Oil slick)

Looks to support:
- Oil slick: Rainbow sheen, gentle wobble.
- Pearl: Soft white, slow.
- Lava: Hot, lumpy, fast.

Requirements:
- Plain HTML, CSS and JavaScript with Three.js. No network requests at runtime; bundle any library locally.
- Keep all real text in the HTML so screen readers and search engines can read it.
- Respect prefers-reduced-motion: start paused and show a "Play motion" button.
- Provide a visible pause control for any motion longer than 5 seconds.
- Keyboard access for every interaction, with visible focus.
- Pause rendering when the effect is off screen; cap devicePixelRatio at 1.75 for canvas or WebGL.

Known limits to respect:
- High wobble with high detail can fold the surface through itself (visible creases).
- The look is a custom shader, not a physical material; it ignores scene lights by design.
- On small screens the blob fills most of the stage; text overlays need contrast.

Before finishing, test: a narrow phone screen (360 px), keyboard-only use, reduced motion, and a slow device.
Reference implementation (MIT): https://goodhandover.co.uk/web-effects/sculptural-3d-blob/
