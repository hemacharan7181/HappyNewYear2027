# For Harshini · Happy New Year 2027 — iOS Liquid Glass Edition

A responsive GitHub Pages story card in a warm cocoa, amber and champagne iOS Liquid Glass aesthetic.

## Visual system
All major surfaces use translucent tinted glass, backdrop blur, luminous borders, inset highlights and soft depth:
- Opening card and cover Polaroid
- Personal letter card
- Promise card
- Manifesting card
- Memory Polaroids and heart keepsake
- Photo booth frame
- Primary and replay buttons

The personal photos remain crisp inside glass frames. The favourite black-and-white close-up is used on the cover and as the softly blended story backdrop.

## Automated story
The recipient presses **Begin our story** once. Seven scenes play in order:
1. Floating heart lantern — 5.2 seconds
2. Personal letter — 11 seconds
3. Paired firework rockets, golden explosions and promise card — 14 seconds
4. Champagne toast — 11.5 seconds
5. Heart keepsake and real Polaroid memories — 14 seconds
6. Wishes for the year ahead — 11 seconds
7. Romantic finale and golden fireworks celebration — 17 seconds

Total duration: about 83.7 seconds. The final scene has a Replay button.

## Performance and accessibility
- One Canvas renderer for stars, rockets, trails, particles and explosions.
- Capped canvas pixel ratio and particle budgets for mobile.
- Canvas pauses when the tab is hidden.
- `prefers-reduced-motion` is respected.
- No JavaScript framework or build step is required.

## GitHub Pages deployment
1. Extract this ZIP.
2. Replace the files in your `HappyNewYear2027` repository with the contents of this folder.
3. Upload the full `images/` folder beside `index.html`.
4. Confirm these root files exist: `index.html`, `style.css`, `script.js`, `fireworks.js`.
5. In GitHub, open **Settings → Pages** and select **Deploy from a branch → main → /(root)**.
6. Save, wait for deployment, then hard-refresh the website.

This package does not automatically push to GitHub; commit the extracted files to publish them.


## iOS Liquid Glass theme
The page now loads `liquid-glass.css` after `style.css`. Keep both stylesheets in the repository root. The extra stylesheet applies one shared frosted-glass material to the cover, letter, promise, manifest, memory frames and buttons while preserving the existing scene and firework scripts.
