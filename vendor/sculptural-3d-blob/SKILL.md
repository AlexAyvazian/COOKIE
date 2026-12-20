---
name: sculptural-3d-blob-web-effect
description: Add the "3D Blob Animation" web effect to a website (A soft liquid 3D blob with an oil-slick iridescent sheen and rim light that wobbles on its own and bulges toward your pointer. One custom Three.js shader.) Use when the user asks for 3d blob animation, three js blob, iridescent shader, liquid blob webgl, organic shape animation, fresnel shader.
---

# 3D Blob Animation

A drop of something precious floating in space: its surface wobbles like liquid, its colour shifts like a soap bubble, and it leans towards your pointer as if curious.

## Get the code
Download https://goodhandover.co.uk/web-effects/sculptural-3d-blob/files/sculptural-3d-blob.zip (MIT) or fetch the files listed in https://goodhandover.co.uk/web-effects/sculptural-3d-blob/files/manifest.json.
The ZIP contains `index.html` (working demo), `effect.bundle.js` (no dependencies), `style.css`, and readable
sources in `src/` (`src/effects/sculptural-3d-blob.js` is the effect; `src/kit/` holds shared helpers).

## Add it to a page
1. Copy `effect.bundle.js` and `style.css` next to the page.
2. Copy the `<article data-fx>` block from `index.html`: the stage element and the controls the effect reads.
   Hide the playground card if the site should not show controls; the defaults still apply.
3. Load `<link rel="stylesheet" href="style.css">` and `<script src="effect.bundle.js" defer></script>`.
4. To change look or behaviour, edit `src/effects/sculptural-3d-blob.js` and rebuild with `npm install && npm run build`.

## Settings
- `wobble`: Wobble (range, default `0.2`)
- `freq`: Wobble detail (range, default `1.2`)
- `speed`: Speed (range, default `0.5`)
- `pull`: Pointer pull (range, default `0.6`)
- `palette`: Sheen (choice, default `oil`)

## Must keep
- Reduced motion: the shell starts paused for `prefers-reduced-motion` and shows Play/Pause.
- Real text stays in HTML; canvas output is decorative (`aria-hidden`).
- Rendering pauses off screen.

## Limits
- High wobble with high detail can fold the surface through itself (visible creases).
- The look is a custom shader, not a physical material; it ignores scene lights by design.
- On small screens the blob fills most of the stage; text overlays need contrast.

## Verify
Open `index.html` through a local server (`npx serve .`), check the frame rate readout stays near 60 fps,
try 360 px width, keyboard-only and reduced motion.
