# For Harshini · Happy New Year 2027 — Final Mobile + Desktop Fix

A complete warm-cocoa, copper and champagne story card for GitHub Pages.

## Story sequence
Press **Begin our story** once. The seven scenes play automatically:

1. Floating gold lantern with a red heart — 5.2 seconds
2. Personal letter — 11 seconds
3. Paired firework rockets launch and burst, then the cream promise card appears — 14 seconds
4. Champagne toast — 11.5 seconds
5. Heart keepsake and real Polaroid memories — 14 seconds
6. Wishes for the year ahead — 11 seconds
7. Romantic finale and golden fireworks celebration — 17 seconds

Total duration: approximately 83.7 seconds. The last scene includes **Replay our story**.

## Fixes in this release
- Replaced accumulated CSS overrides with one clean responsive stylesheet.
- The favourite black-and-white photo fills the entire story background. It no longer renders as a horizontal strip or an inset rectangle.
- The photo is also shown as a framed memory on the opening cover.
- Restored a properly bounded cream promise card with centered text and natural line wrapping.
- Promise card reveal is delayed until the paired rocket launch and explosion sequence has played.
- Toast title, animated glasses and toast copy have separate layout zones.
- Memory Polaroids stay inside the viewport on mobile and desktop.
- Finale content can scroll on shorter screens, so the closing line and replay control are not clipped.
- Includes touch-first sizing for Android Chrome's Desktop site mode.
- Canvas particle count and pixel ratio remain capped for phones; the canvas pauses when the tab is hidden.
- Uses the recipient name **Babee**.

## Project files
Upload these files directly into the root of your GitHub repository:

- `index.html`
- `style.css`
- `script.js`
- `fireworks.js`
- `images/closeup-bw.jpg`
- `images/roses.jpg`
- `images/cinema.jpg`
- `images/photobooth.jpg`

## Deploy
1. Extract the ZIP.
2. Replace the old repository files with these files and the complete `images/` folder.
3. In GitHub, open **Settings → Pages**.
4. Select **Deploy from a branch**, `main`, and `/(root)`.
5. Save, wait for the Pages deployment, then hard-refresh on desktop and mobile.

No build step or external JavaScript library is required.
