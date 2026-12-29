// Draws the app icons with the game's own hero art. Needs `npx vite --port 5199` running: node tools/make-icons.mjs
import { createRequire } from 'node:module';
import { mkdirSync, writeFileSync } from 'node:fs';
const require = createRequire(import.meta.url), pw = require('playwright'), out = new URL('../public/icons/', import.meta.url); mkdirSync(out, { recursive: true });
const b = await pw.chromium.launch(), p = await b.newPage(); await p.goto(process.env.URL ?? 'http://localhost:5199/');
const icons = await p.evaluate(async () => {
  const { drawHero } = await import('/src/art/hero.ts'), { SKINS } = await import('/src/data/content.ts');
  const draw = (S, zoom, round) => {
    const cv = document.createElement('canvas'); cv.width = cv.height = S; const c = cv.getContext('2d'), k = S / 512; c.scale(k, k);
    if (round) { c.beginPath(); c.roundRect(0, 0, 512, 512, 112); c.clip(); }
    const g = c.createRadialGradient(256, 210, 30, 256, 256, 380); g.addColorStop(0, '#ffe27a'); g.addColorStop(0.42, '#f09a2a'); g.addColorStop(1, '#8c2a6e'); c.fillStyle = g; c.fillRect(0, 0, 512, 512);
    c.save(); c.translate(256, 230); c.fillStyle = 'rgba(255,240,170,.38)'; for (let i = 0; i < 14; i++) { c.rotate((Math.PI * 2) / 14); c.beginPath(); c.moveTo(0, 0); c.lineTo(-34, -460); c.lineTo(34, -460); c.fill(); } c.restore();
    c.save(); c.translate(256, 256 + 118 * zoom * 1.0); c.scale(zoom, zoom); drawHero(c, SKINS[0].look, 'idle', 0.2); c.restore(); return cv.toDataURL('image/png');
  };
  return { 'icon-192.png': draw(192, 4, true), 'icon-512.png': draw(512, 4, true), 'maskable-512.png': draw(512, 3.1, false), 'apple-touch-icon.png': draw(180, 3.8, false) };
});
for (const [n, u] of Object.entries(icons)) writeFileSync(new URL(n, out), Buffer.from(u.split(',')[1], 'base64')); await b.close();
