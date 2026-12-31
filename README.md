# Happy New Year, Harshini · Warm Cinematic Edition

A redesigned static GitHub Pages site using a warm cocoa, amber, copper and champagne palette.

## What's included
- Automated 7-scene story with one start action and timed transitions.
- Floating heart lantern and warm sparkles.
- Two decorated crossed firecrackers that launch as the promise sequence begins.
- Canvas-powered golden rocket trails, 360° explosions, gravity-driven particles and a finale volley.
- Animated cream promise card, champagne toast, heart and Polaroid memory reveal.
- Your original personal messages and all four uploaded photos.
- Replay button at the end.

## Performance approach
- A single HTML5 Canvas animation loop handles stars, rockets, trails, sparks and explosions.
- Canvas device-pixel ratio and particle budgets are capped for mobile.
- Motion is mostly opacity and transform animations.
- Canvas pauses when the tab is hidden.
- `prefers-reduced-motion` is supported.

## Publish on GitHub Pages
1. Extract the ZIP.
2. Upload the contents of this folder directly into the root of your repository.
3. Confirm `index.html`, `style.css`, `script.js`, `fireworks.js`, and `images/` are siblings.
4. In GitHub, open **Settings → Pages**.
5. Choose **Deploy from a branch**, select `main` and `/(root)`, then Save.
6. After deployment, hard refresh the site.

No build command or external JavaScript library is required.


## Mobile photo visibility update
- The opening card now includes a clearly framed version of `images/closeup-bw.jpg`.
- On narrow screens, the ambient photo uses full-width scaling rather than `cover` cropping.
- Short-screen phones get a compact cover layout and an internally scrollable card to prevent clipping.
- The photo remains subtly visible behind all automated story scenes.
