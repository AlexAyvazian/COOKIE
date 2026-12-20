Build a "Animated Mesh Gradient" effect for my website.

What it does: A full-screen WebGL mesh gradient: four colour points on slow Lissajous paths; each pixel’s colour = inverse-distance-weighted blend of the four colours after warping the UV with low-frequency fbm noise (swirl), plus hash grain to prevent banding. Colours, speed, swirl and grain uniforms; a headline over it.

Settings to expose as variables (with these ranges):
- Colour 1: color (default #ff6a3d)
- Colour 2: color (default #7c3aed)
- Colour 3: color (default #06b6d4)
- Colour 4: color (default #fde68a)
- Flow speed: 0 to 2 (default 0.4)
- Swirl: 0 to 3 (default 1.2)
- Grain: 0 to 0.2 (default 0.06)

Looks to support:
- Sunrise: Warm, slow, light grain.
- Lagoon: Cool blues and greens.
- Acid: Loud colours, strong swirl.

Requirements:
- Plain HTML, CSS and JavaScript with Three.js. No network requests at runtime; bundle any library locally.
- Keep all real text in the HTML so screen readers and search engines can read it.
- Respect prefers-reduced-motion: start paused and show a "Play motion" button.
- Provide a visible pause control for any motion longer than 5 seconds.
- Keyboard access for every interaction, with visible focus.
- Pause rendering when the effect is off screen; cap devicePixelRatio at 1.75 for canvas or WebGL.

Known limits to respect:
- Swirl above about 2.5 tears the colour fields into streaks.
- Without grain, smooth gradients show banding on 8-bit screens; keep at least 0.02.
- Headline contrast changes as colours move; test your text against every colour, or add a scrim.

Before finishing, test: a narrow phone screen (360 px), keyboard-only use, reduced motion, and a slow device.
Reference implementation (MIT): https://goodhandover.co.uk/web-effects/shader-mesh-gradient/
