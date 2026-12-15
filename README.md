# Mockup Studio

Paste a product link, click through it until it shows the right state, lift the elements that should float, and export a 3D perspective mockup as a PNG.

- `app/api/capture/route.ts`: headless Chrome (puppeteer-core + @sparticuz/chromium) loads the link, replays the steps and returns the screen plus each lifted element.
- `app/lib/engine.ts`: Three.js renderer (tilted card, lifted layers, backdrop, focus blur) and PNG export.
- `app/Studio.tsx`: the interface.

Local: `CHROME_PATH=/path/to/chrome ALLOW_PRIVATE=1 npm run dev` (ALLOW_PRIVATE lets it open localhost).
