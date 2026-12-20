---
name: shader-mesh-gradient-web-effect
description: Add the "Animated Mesh Gradient" web effect to a website (A living mesh gradient: four colour points drift and swirl into each other with film grain, rendered by one small shader. Pick colours, flow and grain.) Use when the user asks for mesh gradient, animated gradient background, gradient shader, stripe gradient animation, webgl gradient background, moving gradient css.
---

# Animated Mesh Gradient

The modern hero background: soft colour fields that slowly wander and fold into one another, with fine grain so the gradient never bands.

## Get the code
Download https://goodhandover.co.uk/web-effects/shader-mesh-gradient/files/shader-mesh-gradient.zip (MIT) or fetch the files listed in https://goodhandover.co.uk/web-effects/shader-mesh-gradient/files/manifest.json.
The ZIP contains `index.html` (working demo), `effect.bundle.js` (no dependencies), `style.css`, and readable
sources in `src/` (`src/effects/shader-mesh-gradient.js` is the effect; `src/kit/` holds shared helpers).

## Add it to a page
1. Copy `effect.bundle.js` and `style.css` next to the page.
2. Copy the `<article data-fx>` block from `index.html`: the stage element and the controls the effect reads.
   Hide the playground card if the site should not show controls; the defaults still apply.
3. Load `<link rel="stylesheet" href="style.css">` and `<script src="effect.bundle.js" defer></script>`.
4. To change look or behaviour, edit `src/effects/shader-mesh-gradient.js` and rebuild with `npm install && npm run build`.

## Settings
- `c1`: Colour 1 (color, default `#ff6a3d`)
- `c2`: Colour 2 (color, default `#7c3aed`)
- `c3`: Colour 3 (color, default `#06b6d4`)
- `c4`: Colour 4 (color, default `#fde68a`)
- `speed`: Flow speed (range, default `0.4`)
- `swirl`: Swirl (range, default `1.2`)
- `grain`: Grain (range, default `0.06`)

## Must keep
- Reduced motion: the shell starts paused for `prefers-reduced-motion` and shows Play/Pause.
- Real text stays in HTML; canvas output is decorative (`aria-hidden`).
- Rendering pauses off screen.

## Limits
- Swirl above about 2.5 tears the colour fields into streaks.
- Without grain, smooth gradients show banding on 8-bit screens; keep at least 0.02.
- Headline contrast changes as colours move; test your text against every colour, or add a scrim.

## Verify
Open `index.html` through a local server (`npx serve .`), check the frame rate readout stays near 60 fps,
try 360 px width, keyboard-only and reduced motion.
